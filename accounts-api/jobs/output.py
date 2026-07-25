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

DEPARTMENT_CHOICES = (
    ("ADM", "Administration"),
    ("TRN", "Transport"),
    ("HR", "Human Resources"),
    ("IT", "Information Technology"),
    ("FIN", "Finance"),
    ("MKT", "Marketing"),
    ("WRH", "Warehouse"),
    ("MDL", "Medical Logistics"),
)

CATEGORY_INITIALS = {
    "sea": "SC",
    "air": "AC",
    "transport": "TR",
    "packing": "PM",
    "car_hire": "CH",
    "letter_delivery": "LD",
    "others": "OTH",
}

DOCUMENT_TYPES = [
    ("LOA", "Letter of Authority"),
    ("bl", "Bill of Lading (BL)"),
    ("awb", "Air Waybill (AWB)"),
    ("invoice", "Invoice"),
    ("receipt", "Receipt"),
    ("pre_alert", "Pre-Alert Document"),
    ("packing_list", "Packing List"),
    ("certificate", "Certificate"),
    ("POD", "Proof of Delivery"),
    ("other", "Other"),
]

# Shared Choices
JOB_TYPE_CHOICES = (
    ("sea", "Sea Clearing"),
    ("air", "Air clearing"),
    ("transport", "Transport"),
    ("packing", "Packing & Moving"),
    ("car_hire", "Car Hire"),
    ("letter_delivery", "Letter Delivery"),
    ("others", "others"),
)


JOB_STATUS_CHOICES = (
    ("pending", "Pending"),
    ("in_progress", "In Progress"),
    ("on_hold", "On Hold"),
    ("completed", "Completed"),
    ("cancelled", "Cancelled"),
)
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
from jobs.models.constants import DOCUMENT_TYPES
from django.contrib.auth import get_user_model
from jobs.models.job import Job

User = get_user_model()


class JobDocument(models.Model):
    job = models.ForeignKey(Job, on_delete=models.CASCADE, related_name="documents")
    file = models.FileField(upload_to="job_documents/%Y/%m/")
    title = models.CharField(max_length=255, blank=True)
    description = models.TextField(blank=True)
    document_type = models.CharField(
        max_length=50, choices=DOCUMENT_TYPES, default="other"
    )
    uploaded_by = models.ForeignKey(
        User, on_delete=models.SET_NULL, null=True, related_name="documents_uploaded"
    )
    uploaded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "job_documents"
        ordering = ["-uploaded_at"]

    def __str__(self):
        return f"{self.title or self.file.name} — {self.job.job_id}"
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
from django.db import models
from django.contrib.auth import get_user_model
from django.utils import timezone

# from apps.invoices.models import Invoice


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
from django.db import models
from jobs.models.job import Job
from django.contrib.auth import get_user_model

User = get_user_model()


class JobMedia(models.Model):
    MEDIA_TYPE_CHOICES = (
        ("image", "Image"),
        ("video", "Video"),
    )

    job = models.ForeignKey(Job, on_delete=models.CASCADE, related_name="media")
    file = models.FileField(upload_to="job_media/%Y/%m/%d/")
    media_type = models.CharField(
        max_length=10, choices=MEDIA_TYPE_CHOICES, default="image"
    )
    caption = models.CharField(max_length=255, blank=True)
    title = models.CharField(max_length=200, blank=True, null=True)
    file_size = models.PositiveBigIntegerField(blank=True, null=True)
    mime_type = models.CharField(max_length=100, blank=True, null=True)
    thumbnail = models.ImageField(
        upload_to="job_media/thumbnails/%Y/%m/%d/", blank=True, null=True
    )
    uploaded_by = models.ForeignKey(
        User, on_delete=models.SET_NULL, null=True, related_name="media_uploaded"
    )
    uploaded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "job_media"
        ordering = ["-uploaded_at"]
        verbose_name = "Job Media"
        verbose_name_plural = "Job Media"

    def __str__(self):
        return f"{self.get_media_type_display()} — {self.job.job_id}"

    def save(self, *args, **kwargs):
        """Auto-detect media type and capture file size from the file field."""
        if self.file and not self.media_type:
            self.media_type = self._detect_media_type()
        if self.file and hasattr(self.file, "size"):
            self.file_size = self.file.size
        super().save(*args, **kwargs)

    def _detect_media_type(self):
        name = self.file.name.lower()
        if name.endswith((".jpg", ".jpeg", ".png", ".gif", ".webp", ".heic", ".bmp")):
            return "image"
        if name.endswith((".mp4", ".mov", ".avi", ".mkv", ".webm", ".m4v")):
            return "video"
        return "other"

    @property
    def is_image(self):
        return self.media_type == "image"

    @property
    def is_video(self):
        return self.media_type == "video"
from django.db import models
from jobs.models.job import Job
from django.contrib.auth import get_user_model

User = get_user_model()


class Note(models.Model):
    job = models.ForeignKey(Job, on_delete=models.CASCADE, related_name="notes")
    comment = models.TextField()
    created_by = models.ForeignKey(
        User, on_delete=models.SET_NULL, null=True, related_name="notes_created"
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "job_notes"
        ordering = ["-created_at"]

    def __str__(self):
        return f"Note on {self.job.job_id} by {self.created_by}"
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
from django.db import models
from django.conf import settings
from django.utils.translation import gettext_lazy as _
from jobs.models.job import Job

class ReminderPriority(models.TextChoices):
    LOW = 'LOW', _('Low')
    MEDIUM = 'MEDIUM', _('Medium')
    HIGH = 'HIGH', _('High')
    CRITICAL = 'CRITICAL', _('Critical')

class Reminder(models.Model):
    """
    Manages internal billing checkpoints, invoicing alerts, and critical milestone 
    follow-ups mapped explicitly to a concrete Job instance. Replaces polymorphic chains.
    """
    id = models.BigAutoField(primary_key=True)
    
    job = models.ForeignKey(
        Job,
        on_delete=models.CASCADE,
        related_name="reminders",
        help_text=_("The parent Aggregate Root Job this reminder tracks milestones for.")
    )
    
    title = models.CharField(max_length=255, db_index=True)
    description = models.TextField(blank=True, default="")
    
    remind_at = models.DateTimeField(
        db_index=True,
        help_text=_("The scheduled execution timestamp when the notification triggers.")
    )
    
    priority = models.CharField(
        max_length=20,
        choices=ReminderPriority.choices,
        default=ReminderPriority.MEDIUM,
        db_index=True
    )
    
    is_completed = models.BooleanField(default=False, db_index=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="created_job_reminders"
    )
    
    assigned_to = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="assigned_job_reminders",
        null=True,
        blank=True,
        help_text=_("The operator required to take action on this reminder alert.")
    )
    
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'erp_job_reminders'
        ordering = ['remind_at', '-priority']
        indexes = [
            models.Index(fields=['job', 'is_completed', 'remind_at']),
            models.Index(fields=['assigned_to', 'is_completed']),
        ]
        constraints = [
            models.CheckConstraint(
                condition=models.Q(priority__in=ReminderPriority.values),
                name="valid_reminder_priority"
            )
        ]

    def __str__(self) -> str:
        status_flag = "[X]" if self.is_completed else "[ ]"
        return f"{status_flag} {self.title} - Job: {self.job.job_id} (Due: {self.remind_at})"
    

class JobInvoiceReminderState(models.Model):
    """Tracks invoice reminder cadence per job."""

    job_id = models.CharField(max_length=100, unique=True, db_index=True)
    job_type = models.CharField(max_length=50)

    last_reminder_sent = models.DateTimeField(null=True, blank=True)
    next_reminder_due = models.DateTimeField(null=True, blank=True)
    reminder_count = models.PositiveIntegerField(default=0)

    class Meta:
        db_table = "job_invoice_reminder_states"
        verbose_name = "Job Invoice Reminder State"

    def __str__(self):
        return f"ReminderState({self.job_id})"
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
from django.db import models
from jobs.models.job import Job
from django.contrib.auth import get_user_model

User = get_user_model()


class UpdateLog(models.Model):
    """
    Formal update entries per job — replaces the #update-tagged ChatMessage pattern.
    Created explicitly by staff; surfaced in job timeline and reports.
    """

    job = models.ForeignKey(Job, on_delete=models.CASCADE, related_name="update_logs")
    title = models.CharField(max_length=200)
    description = models.TextField()
    created_by = models.ForeignKey(
        User, on_delete=models.SET_NULL, null=True, related_name="update_logs_created"
    )
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)
    is_milestone = models.BooleanField(default=False)
    is_completed = models.BooleanField(default=False)
    is_external = models.BooleanField(default=False)

    class Meta:
        db_table = "job_update_logs"
        ordering = ["-created_at"]

    def __str__(self):
        return f"Update on {self.job.job_id} @ {self.created_at:%Y-%m-%d %H:%M}"
from jobs.models.job import Job, OtherJobDetails
from jobs.models.constants import *
from jobs.models.sea import SeaClearingDetails
from jobs.models.air import AirClearingDetails
from jobs.models.transport import TransportationDetails
from jobs.models.packing import PackingDetails
from jobs.models.car_hire import CarHireDetails
from jobs.models.letter import LetterDeliveryDetails
from jobs.models.note import Note
from jobs.models.document import JobDocument
from jobs.models.media import JobMedia
from jobs.models.item import Item
from jobs.models.delivery_location import DeliveryLocation
from jobs.models.update_log import UpdateLog
from jobs.models.reminder import Reminder, ReminderPriority, JobInvoiceReminderState

__all__ = [
    "Job",
    "SeaClearingDetails",
    "AirClearingDetails",
    "TransportationDetails",
    "PackingDetails",
    "CarHireDetails",
    "LetterDeliveryDetails",
    "Note",
    "JobDocument",
    "JobMedia",
    "Item",
    "DeliveryLocation",
    "UpdateLog",
    "Reminder",
    "ReminderPriority",
    "JobInvoiceReminderState",
    "OtherJobDetails",
]
