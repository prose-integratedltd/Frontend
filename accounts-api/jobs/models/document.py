from django.db import models
from jobs.models.constants import DOCUMENT_TYPES
from django.contrib.auth import get_user_model
from jobs.models.job import Job

User = get_user_model()


class JobDocument(models.Model):
    job = models.ForeignKey(Job, on_delete=models.CASCADE, related_name="documents")
    file = models.FileField(upload_to="job_documents/%Y/%m/")
    title = models.CharField(max_length=255, blank=True)
    description = models.TextField(blank=True)
    document_type = models.CharField(
        max_length=50, choices=DOCUMENT_TYPES, default="other"
    )
    uploaded_by = models.ForeignKey(
        User, on_delete=models.SET_NULL, null=True, related_name="documents_uploaded"
    )
    uploaded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "job_documents"
        ordering = ["-uploaded_at"]

    def __str__(self):
        return f"{self.title or self.file.name} — {self.job.job_id}"
