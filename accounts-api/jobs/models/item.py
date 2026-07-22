from django.db import models
from jobs.models.job import Job

from django.contrib.auth import get_user_model

User = get_user_model()


class Item(models.Model):
    """Cargo / inventory item lines on a job."""

    job = models.ForeignKey(Job, on_delete=models.CASCADE, related_name="items")
    description = models.CharField(max_length=255)
    qty = models.DecimalField(max_digits=10, decimal_places=3, default=1)
    unit = models.CharField(max_length=50, blank=True)
    weight_kg = models.DecimalField(
        max_digits=10, decimal_places=3, null=True, blank=True
    )
    notes = models.TextField(blank=True)
    created_by = models.ForeignKey(
        User, on_delete=models.SET_NULL, null=True, related_name="items_created"
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "job_items"
        ordering = ["created_at"]

    def __str__(self):
        return f"{self.description} x {self.qty} — {self.job.job_id}"
