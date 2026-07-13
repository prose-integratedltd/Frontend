from rest_framework.authentication import SessionAuthentication
from rest_framework.exceptions import AuthenticationFailed


class Session401Authentication(SessionAuthentication):
    def authenticate_header(self, request):
        return "Session"

    def enforce_csrf(self, request):
        return super().enforce_csrf(request)