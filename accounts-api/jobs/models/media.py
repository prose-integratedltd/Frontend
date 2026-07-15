from django.db import models
from django.conf import settings
from django.utils.translation import gettext_lazy as _
from jobs.models.job import Job


class Media(models.Model):
    """
    Manages operational multimedia assets (photos, videos, audio recordings)
    capturing cargo conditions, damage records, proof of delivery, or site surveys.
    """

    id = models.BigAutoField(primary_key=True)

    job = models.ForeignKey(
        Job,
        on_delete=models.CASCADE,
        related_name="media_attachments",
        help_text=_(
            "The parent Aggregate Root Job this media attachment is associated with."
        ),
    )

    media_type = models.CharField(
        max_length=30,
        db_index=True,
        help_text=_(
            "Standard media category (e.g., DAMAGE_PHOTO, SURVEY_VIDEO, PROOF_OF_DELIVERY)."
        ),
    )

    title = models.CharField(max_length=255, blank=True, default="")

    file_path = models.FileField(
        upload_to="jobs/media/%Y/%m/%d/",
        max_length=500,
        help_text=_("Storage pointer mapping for the media asset."),
    )

    file_size = models.PositiveIntegerField(
        help_text=_("Size of the media file in bytes.")
    )

    uploaded_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="uploaded_job_media",
    )

    latitude = models.DecimalField(
        max_digits=9,
        decimal_places=6,
        null=True,
        blank=True,
        help_text=_(
            "Optional GPS coordinate showing where the media asset was captured."
        ),
    )

    longitude = models.DecimalField(
        max_digits=9,
        decimal_places=6,
        null=True,
        blank=True,
        help_text=_(
            "Optional GPS coordinate showing where the media asset was captured."
        ),
    )

    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        db_table = "erp_job_media"
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["job", "media_type"]),
        ]

    def __str__(self) -> str:
        return f"Media {self.id} ({self.media_type}) - Job: {self.job.job_id}"
