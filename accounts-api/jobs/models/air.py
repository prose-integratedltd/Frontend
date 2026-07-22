from django.db import models

from jobs.models.job import Job

class AirClearingDetails(models.Model):
    job = models.OneToOneField(
        Job, on_delete=models.CASCADE, related_name="air_details"
    )
    awb_number = models.CharField(max_length=100, blank=True)
    airline = models.CharField(max_length=100, blank=True)
    flight_number = models.CharField(max_length=50, blank=True)
    origin_airport = models.CharField(max_length=100, blank=True)
    destination_airport = models.CharField(max_length=100, blank=True)

    pre_alert = models.BooleanField(default=False)
    pre_alert_date = models.DateField(null=True, blank=True)
    eta = models.DateField(null=True, blank=True)
    ata = models.DateField(null=True, blank=True)
    weight = models.DecimalField(max_digits=10, decimal_places=3, null=True, blank=True)
    pieces = models.PositiveBigIntegerField(null=True, blank=True)

    class Meta:
        db_table = "air_clearing_details"

    def __str__(self):
        return f"Air details - {self.job.job_id}"