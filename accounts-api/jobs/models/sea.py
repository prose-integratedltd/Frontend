from django.db import models
from jobs.models.job import Job


class SeaClearingDetails(models.Model):
    job = models.OneToOneField(
        Job, on_delete=models.CASCADE, related_name="sea_details"
    )
    bl_number = models.CharField(max_length=100, blank=True)
    shipping_date = models.CharField(max_length=100, blank=True)
    container_number = models.CharField(max_length=100, blank=True)
    vessel_name = models.CharField(max_length=100, blank=True)
    port_of_loading = models.CharField(max_length=100, blank=True)
    port_of_discharge = models.CharField(max_length=100, blank=True)

    pre_alert = models.BooleanField(default=False)
    pre_alert_date = models.DateField(null=True, blank=True)
    eta = models.DateField(null=True, blank=True)
    ata = models.DateField(null=True, blank=True)
    weight = models.DecimalField(max_digits=10, decimal_places=3, null=True, blank=True)

    class Meta:
        db_table = "sea_clearing_details"

    def __str__(self):
        return f"Sea details - {self.job.job_id}"
