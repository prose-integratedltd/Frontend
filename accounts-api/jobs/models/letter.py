from django.db import models
from jobs.models.job import Job


class LetterDeliveryDetails(models.Model):
    job = models.OneToOneField(
        Job, on_delete=models.CASCADE, related_name="letter_delivery_details"
    )
    pickup_location = models.TextField(blank=True, null=True)
    delivery_date = models.DateTimeField(blank=True, null=True)
    pickup_date = models.DateTimeField(blank=True, null=True)
    recipient_name = models.CharField(max_length=200, blank=True)
    recipient_phone = models.CharField(max_length=20, blank=True)
    courier = models.CharField(max_length=100, blank=True)
    is_delivered = models.BooleanField(default=True)

    class Meta:
        db_table = "letter_delivery_details"

    def __str__(self):
        return f"Letter delivery details - {self.job.job_id}"
