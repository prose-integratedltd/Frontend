from django.db import models
from django.conf import settings
from django.utils.translation import gettext_lazy as _
from jobs.models.job import Job

class UpdateLog(models.Model):
    """
    State tracking engine that logs critical data adjustments, status migrations, 
    and general operations on a Job. Replaces unstructured generic trails with an 
    indexed foreign key constraint to the Job Aggregate Root.
    """
    id = models.BigAutoField(primary_key=True)
    
    job = models.ForeignKey(
        Job,
        on_delete=models.CASCADE,
        related_name="update_logs",
        help_text=_("The parent Aggregate Root Job this audit log is recording data changes for.")
    )
    
    action = models.CharField(
        max_length=100,
        db_index=True,
        help_text=_("The functional system operation (e.g., STATUS_CHANGED, SPECIFIC_DATA_PATCHED).")
    )
    
    field_name = models.CharField(
        max_length=100,
        blank=True,
        default="",
        db_index=True,
        help_text=_("The exact attribute targeted by this data state transition.")
    )
    
    old_value = models.TextField(
        blank=True, 
        default="",
        help_text=_("Serialized string layout of the property's previous state.")
    )
    
    new_value = models.TextField(
        blank=True, 
        default="",
        help_text=_("Serialized string layout of the property's updated state.")
    )
    
    triggered_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="triggered_job_logs",
        help_text=_("The active system identity driving this state modification.")
    )
    
    timestamp = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        db_table = 'erp_job_update_logs'
        ordering = ['-timestamp']
        indexes = [
            models.Index(fields=['job', 'action', 'timestamp']),
            models.Index(fields=['job', 'field_name']),
        ]

    def __str__(self) -> str:
        return f"Log {self.id} | Job {self.job.job_id} | {self.action} by {self.triggered_by.username}"