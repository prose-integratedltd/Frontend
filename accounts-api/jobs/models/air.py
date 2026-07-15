from django.db import models
from django.utils.translation import gettext_lazy as _
from jobs.models.job import Job

class AirClearingJob(models.Model):
    """
    Specialized extension for Air Freight Clearing Operations. Linked directly 
    to the Aggregate Root Job model via a one-to-one relationship.
    """
    job = models.OneToOneField(
        Job,
        on_delete=models.CASCADE,
        primary_key=True,
        related_name='air_details',
        help_text=_("Pointer to the concrete base Aggregate Root Job instance.")
    )
    
    awb_number = models.CharField(
        max_length=50, 
        db_index=True, 
        help_text=_("Air Waybill Number.")
    )
    
    airline = models.CharField(
        max_length=100, 
        db_index=True, 
        help_text=_("Air carrier executing the transportation.")
    )
    
    flight_number = models.CharField(
        max_length=30, 
        blank=True, 
        default=""
    )
    
    chargeable_weight = models.DecimalField(
        max_digits=12, 
        decimal_places=2, 
        default=0.00,
        help_text=_("Chargeable weight in kilograms.")
    )
    
    airport_of_departure = models.CharField(max_length=50, db_index=True)
    airport_of_destination = models.CharField(max_length=50, db_index=True)
    
    etd = models.DateTimeField(
        null=True, 
        blank=True, 
        help_text=_("Estimated Time of Departure.")
    )
    
    eta = models.DateTimeField(
        null=True, 
        blank=True, 
        help_text=_("Estimated Time of Arrival.")
    )
    
    ata = models.DateTimeField(
        null=True, 
        blank=True, 
        help_text=_("Actual Time of Arrival.")
    )

    class Meta:
        db_table = 'erp_air_clearing_jobs'
        verbose_name = _("Air Clearing Job")
        verbose_name_plural = _("Air Clearing Jobs")

    def __str__(self) -> str:
        return f"Air Clearing for Base Job: {self.job.job_id if self.job else self.pk}"