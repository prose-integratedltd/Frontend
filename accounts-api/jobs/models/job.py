from django.db import models
from django.contrib.auth import get_user_model
from django.utils import timezone

# from apps.invoices.models import Invoice
from .constants import (
    DEPARTMENT_CHOICES,
    JOB_STATUS_CHOICES,
    JOB_TYPE_CHOICES,
    CATEGORY_INITIALS,
)

User = get_user_model()


class Job(models.Model):
    "Job model"

    job_id = models.CharField(max_length=100, unique=True, db_index=True)
    job_type = models.CharField(max_length=20, choices=JOB_TYPE_CHOICES, db_index=True)
    po_number = models.CharField(max_length=100, blank=True, null=True)
    client = models.ForeignKey(
        "clients.Client", on_delete=models.PROTECT, related_name="jobs"
    )
    invoice_id = models.CharField(max_length=100, null=True, blank=True, db_index=True)
    # invoice = models.ForeignKey(Invoice, on_delete=models.SET_NULL, null=True)

    status = models.CharField(
        max_length=20, choices=JOB_STATUS_CHOICES, default="pending", db_index=True
    )
    description = models.TextField(blank=True)
    department = models.CharField(
        max_length=10, choices=DEPARTMENT_CHOICES, blank=True, null=True
    )
    created_by = models.ForeignKey(
        User, on_delete=models.SET_NULL, null=True, related_name="jobs_created"
    )
    updated_by = models.ForeignKey(
        User, on_delete=models.SET_NULL, null=True, related_name="jobs_updated"
    )
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)
    completed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = "jobs"
        ordering = ["created_at"]
        indexes = [
            models.Index(fields=["job_type", "status"]),
            models.Index(fields=["client", "status"]),
        ]

    def __str__(self):
        return f"{self.job_id} [{self.get_job_type_display()}]"

    def save(self, *args, **kwargs):
        # Auto-generate job_id if not set
        if not self.job_id:
            self.job_id = self._generate_job_id()
        # set the job department from created by department
        self.department = self.created_by.department
        super().save(*args, **kwargs)

    def delete(self, using=None, keep_parents=False):
        if (
            hasattr(self, "invoice")
            and self.invoice
            and self.invoice.status in ("submiited", "paid")
        ):
            raise ValueError(
                f"Cannot delete job because its invoice has been {self.invoice.status}."
            )
        if hasattr(self, "rfq") and self.rfq.status in ("awarded", "submitted"):
            raise ValueError(f"Cannot delete job with RFQ status '{self.rfq.status}'.")
        return super().delete(using=using, keep_parents=keep_parents)

    def mark_completed(self):
        self.status = "completed"
        self.completed_at = timezone.now()
        self.save(update_fields=["status", "completed", "updated_at"])

    def _generate_job_id(self):
        category_initials = CATEGORY_INITIALS.get(self.job_type, "XX")
        current_year = timezone.now().year
        prefix = f"PIL{category_initials}{current_year}"

        last_job = (
            Job.objects.filter(job_id__startswith=prefix).order_by("-job_id").first()
        )

        if last_job:
            last_sequence = int(last_job.job_id.split(prefix)[1])
            new_sequence = last_sequence + 1
        else:
            new_sequence = 1

        return f"{prefix}{new_sequence:06d}"

    @property
    def details(self):
        """Returns the type-specific details object"""
        detail_map = {
            "sea": "sea_details",
            "air": "air_details",
            "transport": "transport_details",
            "packing": "packing_details",
            "car_hire": "car_hire_details",
            "letter_delivery": "letter_delivery_details",
        }
        attr = detail_map.get(self.job_type)
        return getattr(self, attr, None) if attr else None


class OtherJobDetails(models.Model):
    job = models.OneToOneField(
        Job,
        on_delete=models.CASCADE,
        related_name="other_details",
    )

    service_name = models.CharField(max_length=200)
    service_date = models.DateTimeField(null=True, blank=True)
    location = models.TextField(blank=True)
    contact_person = models.CharField(max_length=100, blank=True)
    contact_phone = models.CharField(max_length=20, blank=True)
    special_requirements = models.TextField(blank=True)

    class Meta:
        db_table = "other_job_details"
