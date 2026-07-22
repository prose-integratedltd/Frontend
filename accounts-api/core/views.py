from django.contrib.auth import get_user_model
from rest_framework import viewsets, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny
from rest_framework.filters import SearchFilter, OrderingFilter
from django_filters.rest_framework import DjangoFilterBackend
from django.core.exceptions import FieldDoesNotExist

# from core.models import Notification, NotificationPreference, ApiRequestLog

from core.permissions import (
    IsAuthenticatedAndActive,
    IsOwnerOrAdmin,
    IsAdminOrReadOnly,
)

from core.pagination import StandardResultsSetPagination
from core.versioning import APIVersioning


class BaseModelViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticatedAndActive, IsOwnerOrAdmin]
    pagination_class = StandardResultsSetPagination
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    versioning_class = APIVersioning

    def get_queryset(self):
        queryset = super().get_queryset()
        user = self.request.user
        if user.is_staff:
            return queryset

        model = queryset.model
        field_names = [field.name for field in model._meta.fields]
        if "created_by" in field_names:
            return queryset.filter(created_by=user)
        if "user" in field_names:
            return queryset.filter(user=user)
        return queryset

    def perform_create(self, serializer):
        model = serializer.Meta.model
        try:
            model._meta.get_field("created_by")
            serializer.save(created_by=self.request.user)
        except FieldDoesNotExist:
            try:
                model._meta.get_field("user")
                serializer.save(user=self.request.user)
            except FieldDoesNotExist:
                serializer.save()


class HealthCheckAPIView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        return Response({"status": "ok", "version": "v1"})
