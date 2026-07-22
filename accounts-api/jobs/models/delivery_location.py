from django.db import models
from jobs.models.item import Item
from jobs.models.job import Job
from django.contrib.auth import get_user_model


User = get_user_model()

class DeliveryLocation(models.Model):
    job = models.ForeignKey(Job, on_delete=models.CASCADE, related_name="delivery_locations")
    item = models.ForeignKey(
        Item, on_delete=models.SET_NULL, null=True, blank=True, related_name="locations"
    )
    address = models.TextField(null=True)
    city = models.CharField(max_length=100, blank=True)
    state = models.CharField(max_length=100, blank=True)
    latitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    longitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    contact_name = models.CharField(max_length=100, blank=True)
    contact_phone = models.CharField(max_length=20, blank=True)
    is_primary = models.BooleanField(default=False)
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name="locations_created")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "job_delivery_locations"
        ordering = ["-is_primary", "created_at"]

    def __str__(self):
        return f"{self.address} — {self.job.job_id}"