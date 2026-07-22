from django.db import models
from jobs.models.job import Job
from django.contrib.auth import get_user_model

User = get_user_model()


class JobMedia(models.Model):
    MEDIA_TYPE_CHOICES = (
        ("image", "Image"),
        ("video", "Video"),
    )

    job = models.ForeignKey(Job, on_delete=models.CASCADE, related_name="media")
    file = models.FileField(upload_to="job_media/%Y/%m/%d/")
    media_type = models.CharField(
        max_length=10, choices=MEDIA_TYPE_CHOICES, default="image"
    )
    caption = models.CharField(max_length=255, blank=True)
    title = models.CharField(max_length=200, blank=True, null=True)
    file_size = models.PositiveBigIntegerField(blank=True, null=True)
    mime_type = models.CharField(max_length=100, blank=True, null=True)
    thumbnail = models.ImageField(
        upload_to="job_media/thumbnails/%Y/%m/%d/", blank=True, null=True
    )
    uploaded_by = models.ForeignKey(
        User, on_delete=models.SET_NULL, null=True, related_name="media_uploaded"
    )
    uploaded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "job_media"
        ordering = ["-uploaded_at"]
        verbose_name = "Job Media"
        verbose_name_plural = "Job Media"

    def __str__(self):
        return f"{self.get_media_type_display()} — {self.job.job_id}"

    def save(self, *args, **kwargs):
        """Auto-detect media type and capture file size from the file field."""
        if self.file and not self.media_type:
            self.media_type = self._detect_media_type()
        if self.file and hasattr(self.file, "size"):
            self.file_size = self.file.size
        super().save(*args, **kwargs)

    def _detect_media_type(self):
        name = self.file.name.lower()
        if name.endswith((".jpg", ".jpeg", ".png", ".gif", ".webp", ".heic", ".bmp")):
            return "image"
        if name.endswith((".mp4", ".mov", ".avi", ".mkv", ".webm", ".m4v")):
            return "video"
        return "other"

    @property
    def is_image(self):
        return self.media_type == "image"

    @property
    def is_video(self):
        return self.media_type == "video"
