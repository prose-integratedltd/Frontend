from django.db import models
from django.utils.translation import gettext_lazy as _
from jobs.models.job import Job

class SeaClearingJob(models.Model):
    """
    Specialized extension for Sea Clearing Operations. Linked directly to the 
    Aggregate Root Job model via a rigid OneToOneField relationship.
    """
    job = models.OneToOneField(
        Job,
        on_delete=models.CASCADE,
        primary_key=True,
        related_name='sea_details',
        help_text=_("Pointer to the concrete base Aggregate Root Job instance.")
    )
    
    bl_number = models.CharField(
        max_length=50, 
        db_index=True, 
        help_text=_("Bill of Lading tracking number.")
    )
    
    shipping_line = models.CharField(
        max_length=100, 
        db_index=True, 
        help_text=_("Carrier/Shipping line executing the voyage.")
    )
    
    container_number = models.CharField(
        max_length=50, 
        blank=True, 
        default="", 
        db_index=True
    )
    
    weight = models.DecimalField(
        max_length=12,
        max_digits=12, 
        decimal_places=2, 
        default=0.00,
        help_text=_("Cargo gross weight in metric tonnes/kilograms.")
    )
    
    eta = models.DateTimeField(
        null=True, 
        blank=True, 
        db_index=True, 
        help_text=_("Estimated Time of Arrival.")
    )
    
    ata = models.DateTimeField(
        null=True, 
        blank=True, 
        db_index=True, 
        help_text=_("Actual Time of Arrival.")
    )

    class Meta:
        db_table = 'erp_sea_clearing_jobs'
        verbose_name = _("Sea Clearing Job")
        verbose_name_plural = _("Sea Clearing Jobs")

    def __str__(self) -> str:
        return f"Sea Clearing for Base Job: {self.job_id if self.job else self.pk}"