from django.db import models
from jobs.models.job import Job


class TransportationDetails(models.Model):
    job = models.OneToOneField(
        Job, on_delete=models.CASCADE, related_name="transport_details"
    )
    delivery_location = models.TextField(blank=True, null=True)
    pickup_location = models.TextField(blank=True, null=True)
    delivery_date = models.DateTimeField(blank=True, null=True)
    pickup_date = models.DateTimeField(blank=True, null=True)
    vehicle_type = models.CharField(max_length=100, blank=True)
    driver_name = models.CharField(max_length=100, blank=True)
    driver_phone = models.CharField(max_length=20, blank=True)
    arrival_date = models.DateTimeField(null=True, blank=True)
    distance_km = models.DecimalField(
        max_digits=8, decimal_places=2, null=True, blank=True
    )
    ton = models.DecimalField(max_digits=10, decimal_places=2, blank=True, null=True)

    class Meta:
        db_table = "transport_details"

    def __str__(self):
        return f"Transport details - {self.job.job_id}"
