from django.db import models
from .job import Job

class CarHireDetails(models.Model):
    job = models.OneToOneField(
        Job, on_delete=models.CASCADE, related_name="car_hire_details"
    )
    pickup_location = models.TextField(blank=True, null=True)
    dropoff_location = models.TextField(blank=True, null=True)
    vehicle_type = models.CharField(max_length=100, blank=True, null=True)
    round_trip = models.BooleanField(default=False)
    trip_start_date = models.DateTimeField(blank=True, null=True)
    trip_end_date = models.DateTimeField(blank=True, null=True)
    driver_name = models.CharField(max_length=100, blank=True)

    daily_rate = models.DecimalField(
        max_digits=10, decimal_places=2, null=True, blank=True
    )
    total_days = models.PositiveIntegerField(null=True, blank=True)

    class Meta:
        db_table = "car_hire_details"

    def __str__(self):
        return f"Care hire details - {self.job.job_id}"
