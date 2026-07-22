from django.db import models
from django.contrib.auth import get_user_model

User = get_user_model()


# Create your models here.
class VatRate(models.Model):
    rate = models.DecimalField(default=0.000, max_digits=4, decimal_places=3)
    start_date = models.DateTimeField()
    end_date = models.DateTimeField(null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    created_by = models.ForeignKey(User, on_delete=models.PROTECT, null=True)

    class Meta:
        ordering = ["-start_date"]

    def __str__(self):
        return f"{self.rate * 100}% from {self.start_date}"
