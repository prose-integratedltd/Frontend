from django.db import models
from jobs.models.job import Job


class PackingDetails(models.Model):
    job = models.OneToOneField(
        Job, on_delete=models.CASCADE, related_name="packing_details"
    )
    delivery_location = models.TextField(blank=True, null=True)
    pickup_location = models.TextField(blank=True, null=True)
    delivery_date = models.DateTimeField(blank=True, null=True)
    pickup_date = models.DateTimeField(blank=True, null=True)
    includes_fragile = models.BooleanField(default=False)
    special_instructions = models.TextField(blank=True)

    class Meta:
        db_table = "packing_details"

    def __str__(self):
        return f"Packing details - {self.job.job_id}"
