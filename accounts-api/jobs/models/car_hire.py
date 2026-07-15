from django.db import models
from django.utils.translation import gettext_lazy as _
from jobs.models.job import Job

class CarHireJob(models.Model):
    """
    Specialized extension for Corporate Fleet Management, Chauffeur Services, 
    and Car Rentals. Linked directly to the Aggregate Root Job model.
    """
    job = models.OneToOneField(
        Job,
        on_delete=models.CASCADE,
        primary_key=True,
        related_name='car_hire_details',
        help_text=_("Pointer to the concrete base Aggregate Root Job instance.")
    )
    
    vehicle_class = models.CharField(
        max_length=50, 
        db_index=True,
        help_text=_("Requested class (e.g., Luxury Sedan, Armored SUV, Executive Coaster).")
    )
    
    specific_vehicle_id = models.PositiveIntegerField(
        null=True, 
        blank=True, 
        db_index=True, 
        help_text=_("Optional hard binding to an active fleet instance asset ID.")
    )
    
    start_date = models.DateTimeField(db_index=True)
    end_date = models.DateTimeField(db_index=True)
    
    chauffeur_driven = models.BooleanField(default=True, db_index=True)
    chauffeur_name = models.CharField(max_length=100, blank=True, default="")
    
    fuel_arrangement = models.CharField(
        max_length=50, 
        blank=True, 
        default="Dry Rate",
        help_text=_("Terms of fuel provision (e.g., Wet Rate, Dry Rate).")
    )

    class Meta:
        db_table = 'erp_car_hire_jobs'
        verbose_name = _("Car Hire Job")
        verbose_name_plural = _("Car Hire Jobs")

    def __str__(self) -> str:
        return f"Car Hire for Base Job: {self.job.job_id if self.job else self.pk}"