from django.db import models
from django.conf import settings
from django.utils.translation import gettext_lazy as _
from jobs.models.job import Job

class ReminderPriority(models.TextChoices):
    LOW = 'LOW', _('Low')
    MEDIUM = 'MEDIUM', _('Medium')
    HIGH = 'HIGH', _('High')
    CRITICAL = 'CRITICAL', _('Critical')

class Reminder(models.Model):
    """
    Manages internal billing checkpoints, invoicing alerts, and critical milestone 
    follow-ups mapped explicitly to a concrete Job instance. Replaces polymorphic chains.
    """
    id = models.BigAutoField(primary_key=True)
    
    job = models.ForeignKey(
        Job,
        on_delete=models.CASCADE,
        related_name="reminders",
        help_text=_("The parent Aggregate Root Job this reminder tracks milestones for.")
    )
    
    title = models.CharField(max_length=255, db_index=True)
    description = models.TextField(blank=True, default="")
    
    remind_at = models.DateTimeField(
        db_index=True,
        help_text=_("The scheduled execution timestamp when the notification triggers.")
    )
    
    priority = models.CharField(
        max_length=20,
        choices=ReminderPriority.choices,
        default=ReminderPriority.MEDIUM,
        db_index=True
    )
    
    is_completed = models.BooleanField(default=False, db_index=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="created_job_reminders"
    )
    
    assigned_to = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="assigned_job_reminders",
        null=True,
        blank=True,
        help_text=_("The operator required to take action on this reminder alert.")
    )
    
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'erp_job_reminders'
        ordering = ['remind_at', '-priority']
        indexes = [
            models.Index(fields=['job', 'is_completed', 'remind_at']),
            models.Index(fields=['assigned_to', 'is_completed']),
        ]
        constraints = [
            models.CheckConstraint(
                condition=models.Q(priority__in=ReminderPriority.values),
                name="valid_reminder_priority"
            )
        ]

    def __str__(self) -> str:
        status_flag = "[X]" if self.is_completed else "[ ]"
        return f"{status_flag} {self.title} - Job: {self.job.job_id} (Due: {self.remind_at})"
    

class JobInvoiceReminderState(models.Model):
    """Tracks invoice reminder cadence per job."""

    job_id = models.CharField(max_length=100, unique=True, db_index=True)
    job_type = models.CharField(max_length=50)

    last_reminder_sent = models.DateTimeField(null=True, blank=True)
    next_reminder_due = models.DateTimeField(null=True, blank=True)
    reminder_count = models.PositiveIntegerField(default=0)

    class Meta:
        db_table = "job_invoice_reminder_states"
        verbose_name = "Job Invoice Reminder State"

    def __str__(self):
        return f"ReminderState({self.job_id})"
    