from rest_framework import viewsets, status, parsers
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.db import transaction
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import SearchFilter, OrderingFilter

from jobs.api.filters import JobFilter
from jobs.models.job import Job
from jobs.models.note import Note
from jobs.models.document import Document
from jobs.models.media import Media
from jobs.api.serializers.main import JobSerializer
from jobs.api.serializers.nested import (
    JobNoteSerializer,
    JobDocumentSerializer,
    JobMediaSerializer,
)


class JobViewSet(viewsets.ModelViewSet):
    """
    Unified ViewSet managing the complete lifecycle of Job Aggregate Roots.
    Handles polymorphic creation, detail routing, and child asset attachments.
    """

    queryset = (
        Job.objects.select_related(
            "created_by",
            "assigned_to",
            "sea_details",
            "air_details",
            "transport_details",
            "packing_details",
            "car_hire_details",
            "letter_details",
        )
        .prefetch_related(
            "notes", "documents", "media_attachments", "items", "delivery_locations"
        )
        .all()
    )
    serializer_class = JobSerializer
    permission_classes = [IsAuthenticated]

    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_class = JobFilter
    search_fields = ["job_id", "items__name", "items__sku"]
    ordering_fields = ["created_at", "updated_at", "status"]
    ordering = ["-created_at"]

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context["request"] = self.request
        return context

    @action(detail=True, methods=["post"], url_path="notes")
    def add_note(self, request, pk=None):
        """Adds an operational log note to the specific Job instance."""
        job = self.get_object()
        serializer = JobNoteSerializer(data=request.data)

        if serializer.is_valid():
            serializer.save(job=job, author=request.user)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @action(
        detail=True,
        methods=["post"],
        url_path="documents",
        parser_classes=[parsers.MultiPartParser, parsers.FormParser],
    )
    def upload_document(self, request, pk=None):
        """Attaches official clearing paperwork or permits to the Job context."""
        job = self.get_object()
        serializer = JobDocumentSerializer(data=request.data)

        if serializer.is_valid():
            # Extract file properties from uploaded payload
            uploaded_file = request.FILES.get("file_path")
            file_size = uploaded_file.size if uploaded_file else 0

            serializer.save(job=job, uploaded_by=request.user, file_size=file_size)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @action(
        detail=True,
        methods=["post"],
        url_path="media",
        parser_classes=[parsers.MultiPartParser, parsers.FormParser],
    )
    def upload_media(self, request, pk=None):
        """Saves physical dispatch evidence, inspections, or cargo condition media."""
        job = self.get_object()
        serializer = JobMediaSerializer(data=request.data)

        if serializer.is_valid():
            uploaded_file = request.FILES.get("file_path")
            file_size = uploaded_file.size if uploaded_file else 0

            serializer.save(job=job, uploaded_by=request.user, file_size=file_size)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
