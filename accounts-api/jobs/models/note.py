from django.db import models
from django.conf import settings
from django.utils.translation import gettext_lazy as _
from jobs.models.job import Job

class Note(models.Model):
    """
    Operational audit and system internal notes attached directly to a Job.
    Eliminates GenericForeignKeys in favor of a clean, indexed foreign key to the Job Aggregate Root.
    """
    id = models.BigAutoField(primary_key=True)
    
    job = models.ForeignKey(
        Job,
        on_delete=models.CASCADE,
        related_name="notes",
        help_text=_("The parent Aggregate Root Job this note belongs to.")
    )
    
    author = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="job_notes",
        help_text=_("The user who captured this note.")
    )
    
    content = models.TextField(
        help_text=_("The rich text or plain text content of the operational note.")
    )
    
    is_internal = models.BooleanField(
        default=True,
        db_index=True,
        help_text=_("If True, this note is restricted from external client-facing visibility.")
    )
    
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'erp_job_notes'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['job', 'is_internal', 'created_at']),
        ]

    def __str__(self) -> str:
        return f"Note {self.id} on Job {self.job.job_id} by {self.author.username}"