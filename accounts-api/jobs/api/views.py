# jobs/views.py
from rest_framework import viewsets, mixins, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from django.shortcuts import get_object_or_404

from jobs.api.filters import JobFilter
from jobs.models import (
    Job, Item, UpdateLog, Note, JobDocument, JobMedia, DeliveryLocation,
)
from jobs.api.serializers import (
    JobListSerializer, JobDetailSerializer,
    ItemSerializer, ItemBulkCreateSerializer,
    UpdateLogSerializer, NoteSerializer,
    JobDocumentSerializer, JobMediaSerializer, DeliveryLocationSerializer,
)
from core.pagination import StandardResultsSetPagination


class JobViewSet(viewsets.ModelViewSet):
    pagination_class = StandardResultsSetPagination
    filterset_class = JobFilter
    search_fields = ["job_id", "po_number", "invoice_id", "description"]
    ordering_fields = ["created_at", "updated_at", "status"]
    ordering = ["-created_at"]

    def get_queryset(self):
        return Job.objects.select_related(
            "client",
            "sea_details", "air_details", "transport_details", "packing_details",
            "car_hire_details", "letter_delivery_details", "other_details",
        )

    def get_serializer_class(self):
        if self.action == "list":
            return JobListSerializer
        return JobDetailSerializer

    def perform_destroy(self, instance):
        instance.delete()  # runs the model's own guarded delete()


class JobScopedMixin:
    """Filters a related model's queryset by the job_pk URL kwarg and
    auto-assigns `job` on create. Shared by every nested resource below."""

    job_field = "job"

    def get_job(self):
        return get_object_or_404(Job, pk=self.kwargs["job_pk"])

    def get_queryset(self):
        return self.queryset.filter(**{self.job_field: self.kwargs["job_pk"]})

    def get_serializer_context(self):
        ctx = super().get_serializer_context()
        ctx["job"] = self.get_job()
        return ctx

    def perform_create(self, serializer):
        extra = {}
        if hasattr(serializer.Meta.model, "created_by") and self.request.user.is_authenticated:
            extra["created_by"] = self.request.user
        serializer.save(job=self.get_job(), **extra)


class ItemViewSet(JobScopedMixin, viewsets.ModelViewSet):
    queryset = Item.objects.all()
    serializer_class = ItemSerializer

    @action(detail=False, methods=["post"])
    def bulk(self, request, job_pk=None):
        job = self.get_job()
        serializer = ItemBulkCreateSerializer(
            data=request.data, context={"job": job, "request": request},
        )
        serializer.is_valid(raise_exception=True)
        created = serializer.save()
        return Response(
            ItemSerializer(created, many=True).data,
            status=status.HTTP_201_CREATED,
        )


class UpdateLogViewSet(
    JobScopedMixin,
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    mixins.CreateModelMixin,
    mixins.UpdateModelMixin,
    mixins.DestroyModelMixin,
    viewsets.GenericViewSet,
):
    queryset = UpdateLog.objects.all()
    serializer_class = UpdateLogSerializer

    def perform_create(self, serializer):
        created_by = self.request.user if self.request.user.is_authenticated else None
        serializer.save(job=self.get_job(), created_by=created_by)


class NoteViewSet(
    JobScopedMixin,
    mixins.ListModelMixin, mixins.CreateModelMixin, mixins.DestroyModelMixin,
    viewsets.GenericViewSet,
):
    queryset = Note.objects.all()
    serializer_class = NoteSerializer

    def perform_create(self, serializer):
        created_by = self.request.user if self.request.user.is_authenticated else None
        serializer.save(job=self.get_job(), created_by=created_by)


class JobDocumentViewSet(
    JobScopedMixin,
    mixins.ListModelMixin, mixins.CreateModelMixin, mixins.DestroyModelMixin,
    viewsets.GenericViewSet,
):
    queryset = JobDocument.objects.all()
    serializer_class = JobDocumentSerializer
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def perform_create(self, serializer):
        uploaded_by = self.request.user if self.request.user.is_authenticated else None
        serializer.save(job=self.get_job(), uploaded_by=uploaded_by)


class JobMediaViewSet(
    JobScopedMixin,
    mixins.ListModelMixin, mixins.CreateModelMixin,
    mixins.UpdateModelMixin, mixins.DestroyModelMixin,
    viewsets.GenericViewSet,
):
    queryset = JobMedia.objects.all()
    serializer_class = JobMediaSerializer
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def perform_create(self, serializer):
        uploaded_by = self.request.user if self.request.user.is_authenticated else None
        serializer.save(job=self.get_job(), uploaded_by=uploaded_by)


class DeliveryLocationViewSet(JobScopedMixin, viewsets.ModelViewSet):
    queryset = DeliveryLocation.objects.select_related("item")
    serializer_class = DeliveryLocationSerializer

    def perform_create(self, serializer):
        created_by = self.request.user if self.request.user.is_authenticated else None
        serializer.save(job=self.get_job(), created_by=created_by)