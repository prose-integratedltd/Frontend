from django.db import models
from django.conf import settings
from django.utils.translation import gettext_lazy as _
from jobs.models.job import Job


class Document(models.Model):
    """
    Manages physical file uploads, permits, compliance certificates, and legal
    documentation strictly tied to a concrete Job. Fully replaces GenericForeignKeys.
    """

    id = models.BigAutoField(primary_key=True)

    job = models.ForeignKey(
        Job,
        on_delete=models.CASCADE,
        related_name="documents",
        help_text=_("The parent Aggregate Root Job this document is attached to."),
    )

    document_type = models.CharField(
        max_length=50,
        db_index=True,
        help_text=_(
            "Category of document (e.g., Customs Clearance, Bill of Lading, Gate Pass)."
        ),
    )

    title = models.CharField(max_length=255, db_index=True)

    # Secure storage file reference path mapping
    file_path = models.FileField(
        upload_to="jobs/documents/%Y/%m/%d/",
        max_length=500,
        help_text=_("Secure cloud/on-premise system file pointer location."),
    )

    file_size = models.PositiveIntegerField(
        help_text=_("The recorded size of the uploaded document asset in bytes.")
    )

    uploaded_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="uploaded_job_documents",
    )

    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "erp_job_documents"
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["job", "document_type"]),
        ]

    def __str__(self) -> str:
        return f"{self.title} ({self.document_type}) - Job: {self.job.job_id}"
