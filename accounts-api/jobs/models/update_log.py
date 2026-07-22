from django.db import models
from jobs.models.job import Job
from django.contrib.auth import get_user_model

User = get_user_model()


class UpdateLog(models.Model):
    """
    Formal update entries per job — replaces the #update-tagged ChatMessage pattern.
    Created explicitly by staff; surfaced in job timeline and reports.
    """

    job = models.ForeignKey(Job, on_delete=models.CASCADE, related_name="update_logs")
    title = models.CharField(max_length=200)
    description = models.TextField()
    created_by = models.ForeignKey(
        User, on_delete=models.SET_NULL, null=True, related_name="update_logs_created"
    )
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)
    is_milestone = models.BooleanField(default=False)
    is_completed = models.BooleanField(default=False)
    is_external = models.BooleanField(default=False)

    class Meta:
        db_table = "job_update_logs"
        ordering = ["-created_at"]

    def __str__(self):
        return f"Update on {self.job.job_id} @ {self.created_at:%Y-%m-%d %H:%M}"
