from django.db import models
from jobs.models.job import Job
from django.contrib.auth import get_user_model

User = get_user_model()


class Note(models.Model):
    job = models.ForeignKey(Job, on_delete=models.CASCADE, related_name="notes")
    comment = models.TextField()
    created_by = models.ForeignKey(
        User, on_delete=models.SET_NULL, null=True, related_name="notes_created"
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "job_notes"
        ordering = ["-created_at"]

    def __str__(self):
        return f"Note on {self.job.job_id} by {self.created_by}"
