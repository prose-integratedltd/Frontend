import logging

from django.conf import settings
from django.contrib.auth import (
    authenticate,
    get_user_model,
    login as django_login,
    logout as django_logout,
    password_validation,
    update_session_auth_hash,
)
from django.contrib.auth.tokens import default_token_generator
from django.core.exceptions import ValidationError as DjangoValidationError
from django.core.mail import EmailMultiAlternatives
from django.template.loader import render_to_string
from django.utils.decorators import method_decorator
from django.utils.encoding import force_bytes, force_str
from django.utils.http import urlsafe_base64_decode, urlsafe_base64_encode
from django.views.decorators.csrf import ensure_csrf_cookie

from rest_framework import generics, permissions, status, viewsets
from rest_framework.response import Response
from rest_framework.views import APIView

from .permissions import IsAdminOrSelf
from .serializers import (
    AdminUserSerializer,
    ChangePasswordSerializer,
    LoginSerializer,
    PasswordResetConfirmSerializer,
    PasswordResetRequestSerializer,
    UserSerializer,
)
from .throttles import LoginRateThrottle, PasswordResetRateThrottle

User = get_user_model()
logger = logging.getLogger(__name__)


# --------------------------------------------------------------------------
# CSRF bootstrap
# --------------------------------------------------------------------------
@method_decorator(ensure_csrf_cookie, name="dispatch")
class CSRFTokenView(APIView):
    """
    GET /api/v1/auth/csrf/

    Session auth + React means the SPA needs a csrftoken cookie before it can
    POST to login/logout/etc. Hit this once on app load; it sets the cookie
    and returns 204. The frontend then reads the 'csrftoken' cookie and sends
    it back as the 'X-CSRFToken' header on unsafe requests.
    """

    permission_classes = [permissions.AllowAny]

    def get(self, request):
        return Response(status=status.HTTP_204_NO_CONTENT)


# --------------------------------------------------------------------------
# Login / logout
# --------------------------------------------------------------------------
class LoginView(APIView):
    """POST /api/v1/auth/login/  {email, password} -> sets sessionid cookie"""

    permission_classes = [permissions.AllowAny]
    throttle_classes = [LoginRateThrottle]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        user = authenticate(
            request,
            username=serializer.validated_data["email"].strip().lower(),
            password=serializer.validated_data["password"],
        )
        if user is None:
            return Response(
                {"detail": "Invalid email or password."},
                status=status.HTTP_401_UNAUTHORIZED,
            )
        if not user.is_active:
            return Response(
                {"detail": "This account has been deactivated."},
                status=status.HTTP_403_FORBIDDEN,
            )

        django_login(request, user)
        remember = bool(request.data.get("remember"))
        request.session.set_expiry(
            60 * 60 * 24 * 30 if remember else settings.SESSION_COOKIE_AGE
        )
        return Response(UserSerializer(user).data, status=status.HTTP_200_OK)


class LogoutView(APIView):
    """POST /api/v1/auth/logout/ -> clears the session"""

    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        django_logout(request)
        return Response(status=status.HTTP_204_NO_CONTENT)


# --------------------------------------------------------------------------
# /me
# --------------------------------------------------------------------------
class MeView(generics.RetrieveUpdateDestroyAPIView):
    """
    GET    /api/v1/auth/me/  -> current user
    PATCH  /api/v1/auth/me/  -> partial update of own profile
    PUT    /api/v1/auth/me/  -> full update of own profile
    DELETE /api/v1/auth/me/  -> deactivate own account (soft delete)
    """

    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user

    def perform_destroy(self, instance):
        # Soft delete: deactivate + kill the session rather than removing the
        # row, so related FK data (orders, jobs, audit logs...) stays intact.
        instance.is_active = False
        instance.save(update_fields=["is_active"])
        django_logout(self.request)


class ChangePasswordView(APIView):
    """POST /api/v1/auth/me/change-password/ {old_password, new_password, new_password_confirm}"""

    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = ChangePasswordSerializer(
            data=request.data, context={"request": request}
        )
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        # Keep the current session alive after a password change instead of
        # logging the user out (Django rotates the session auth hash otherwise).
        update_session_auth_hash(request, user)
        return Response(status=status.HTTP_204_NO_CONTENT)


# --------------------------------------------------------------------------
# Admin CRUD over all accounts
# --------------------------------------------------------------------------
class UserViewSet(viewsets.ModelViewSet):
    """
    /api/v1/users/            GET (list, staff only), POST (create, staff only)
    /api/v1/users/{id}/       GET, PATCH, PUT, DELETE (staff only, or self)
    """

    queryset = User.objects.all()
    serializer_class = AdminUserSerializer
    permission_classes = [permissions.IsAuthenticated, IsAdminOrSelf]
    filterset_fields = ["is_active", "is_staff", "is_verified"]
    search_fields = ["email", "first_name", "last_name"]
    ordering_fields = ["date_joined", "email"]

    def get_permissions(self):
        # Only staff may list all accounts or create one directly.
        if self.action in ("list", "create"):
            return [permissions.IsAuthenticated(), permissions.IsAdminUser()]
        return super().get_permissions()

    def get_queryset(self):
        user = self.request.user
        if user.is_staff:
            return User.objects.all()
        return User.objects.filter(pk=user.pk)

    def perform_destroy(self, instance):
        instance.is_active = False
        instance.save(update_fields=["is_active"])


# --------------------------------------------------------------------------
# Forgot / reset password
# --------------------------------------------------------------------------
def _send_password_reset_email(user):
    uid = urlsafe_base64_encode(force_bytes(user.pk))
    token = default_token_generator.make_token(user)
    reset_url = f"{settings.FRONTEND_URL}/reset-password/{uid}/{token}"

    context = {"user": user, "reset_url": reset_url}
    subject = "Reset your password"
    text_body = (
        f"Hi {user.get_short_name()},\n\n"
        f"Use the link below to reset your password. This link expires "
        f"in {settings.PASSWORD_RESET_TIMEOUT // 3600} hours and can only be used once.\n\n"
        f"{reset_url}\n\n"
        f"If you didn't request this, you can safely ignore this email."
    )

    try:
        html_body = render_to_string("accounts/password_reset_email.html", context)
    except Exception:  # template optional — fall back to plain text only
        html_body = None

    email = EmailMultiAlternatives(
        subject=subject,
        body=text_body,
        from_email=settings.DEFAULT_FROM_EMAIL,
        to=[user.email],
    )
    if html_body:
        email.attach_alternative(html_body, "text/html")
    email.send(fail_silently=False)


class PasswordResetRequestView(APIView):
    """
    POST /api/v1/auth/password-reset/  {email}

    Always returns 200 regardless of whether the email exists, to avoid
    leaking which addresses are registered (user enumeration).
    """

    permission_classes = [permissions.AllowAny]
    throttle_classes = [PasswordResetRateThrottle]

    def post(self, request):
        serializer = PasswordResetRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        email = serializer.validated_data["email"].strip().lower()

        try:
            user = User.objects.get(email__iexact=email, is_active=True)
        except User.DoesNotExist:
            user = None

        if user is not None:
            try:
                _send_password_reset_email(user)
            except Exception:
                logger.exception("Failed to send password reset email to %s", email)

        return Response(
            {
                "detail": "If an account exists for that email, a reset link has been sent."
            },
            status=status.HTTP_200_OK,
        )


class PasswordResetConfirmView(APIView):
    """POST /api/v1/auth/password-reset/confirm/ {uid, token, new_password, new_password_confirm}"""

    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = PasswordResetConfirmSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        try:
            uid = force_str(urlsafe_base64_decode(data["uid"]))
            user = User.objects.get(pk=uid, is_active=True)
        except (User.DoesNotExist, ValueError, TypeError, OverflowError):
            user = None

        if user is None or not default_token_generator.check_token(user, data["token"]):
            return Response(
                {"detail": "This password reset link is invalid or has expired."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            password_validation.validate_password(data["new_password"], user=user)
        except DjangoValidationError as exc:
            return Response(
                {"new_password": list(exc.messages)}, status=status.HTTP_400_BAD_REQUEST
            )

        user.set_password(data["new_password"])
        user.save(update_fields=["password"])
        return Response(
            {"detail": "Password has been reset successfully."},
            status=status.HTTP_200_OK,
        )
