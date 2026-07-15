from django.db import models
from django.utils.translation import gettext_lazy as _
from jobs.models.job import Job

class TransportJob(models.Model):
    """
    Specialized extension for Inland Logistics and Haulage Operations. Linked 
    directly to the Aggregate Root Job model.
    """
    job = models.OneToOneField(
        Job,
        on_delete=models.CASCADE,
        primary_key=True,
        related_name='transport_details',
        help_text=_("Pointer to the concrete base Aggregate Root Job instance.")
    )
    
    vehicle_type = models.CharField(
        max_length=50, 
        db_index=True, 
        help_text=_("Type of vehicle required (e.g., 20ft Flatbed, 30-Ton Box Truck).")
    )
    
    driver_name = models.CharField(max_length=100, blank=True, default="")
    driver_phone = models.CharField(max_length=30, blank=True, default="")
    vehicle_registration = models.CharField(max_length=30, blank=True, default="", db_index=True)
    
    tonnage = models.DecimalField(
        max_digits=8, 
        decimal_places=2, 
        default=0.00,
        help_text=_("Capacity weight threshold in metric tonnes.")
    )
    
    pickup_date = models.DateTimeField(null=True, blank=True, db_index=True)
    arrival_date = models.DateTimeField(null=True, blank=True, db_index=True)
    
    consignment_note_number = models.CharField(
        max_length=50, 
        blank=True, 
        default="", 
        db_index=True
    )

    class Meta:
        db_table = 'erp_transport_jobs'
        verbose_name = _("Transport Job")
        verbose_name_plural = _("Transport Jobs")

    def __str__(self) -> str:
        return f"Transport for Base Job: {self.job.job_id if self.job else self.pk}"