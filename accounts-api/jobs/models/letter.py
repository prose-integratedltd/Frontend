from django.db import models
from django.utils.translation import gettext_lazy as _
from jobs.models.job import Job

class LetterDeliveryJob(models.Model):
    """
    Specialized extension for Corporate Courier, Registered Mail, and Secure 
    Document Dispatch services. Linked directly to the Aggregate Root Job model.
    """
    job = models.OneToOneField(
        Job,
        on_delete=models.CASCADE,
        primary_key=True,
        related_name='letter_details',
        help_text=_("Pointer to the concrete base Aggregate Root Job instance.")
    )
    
    recipient_name = models.CharField(max_length=150, db_index=True)
    recipient_contact = models.CharField(max_length=50, blank=True, default="")
    
    delivery_urgency = models.CharField(
        max_length=30,
        default="STANDARD",
        db_index=True,
        help_text=_("Urgency level (e.g., SAME_DAY, NEXT_DAY, STANDARD).")
    )
    
    tracking_number = models.CharField(
        max_length=50,
        unique=True,
        db_index=True,
        help_text=_("Unique courier registry or waybill tracking indicator.")
    )
    
    requires_signature = models.BooleanField(default=True)
    received_by = models.CharField(max_length=100, blank=True, default="")
    signature_timestamp = models.DateTimeField(null=True, blank=True, db_index=True)

    class Meta:
        db_table = 'erp_letter_delivery_jobs'
        verbose_name = _("Letter Delivery Job")
        verbose_name_plural = _("Letter Delivery Jobs")

    def __str__(self) -> str:
        return f"Letter Delivery to {self.recipient_name} for Job: {self.job.job_id if self.job else self.pk}"