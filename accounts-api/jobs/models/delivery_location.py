from django.db import models
from django.utils.translation import gettext_lazy as _
from jobs.models.job import Job


class LocationType(models.TextChoices):
    PICKUP = "PICKUP", _("Pickup Location")
    DELIVERY = "DELIVERY", _("Delivery Location")
    TRANSIT = "TRANSIT", _("Transit Stop")
    PORT_OF_LOADING = "PORT_OF_LOADING", _("Port of Loading")
    PORT_OF_DISCHARGE = "PORT_OF_DISCHARGE", _("Port of Discharge")


class DeliveryLocation(models.Model):
    """
    Geographical manifest mapping stops, sources, checkpoints, and destinations
    directly to a Job Aggregate Root. Replaces loosely coupled generic parameters.
    """

    id = models.BigAutoField(primary_key=True)

    job = models.ForeignKey(
        Job,
        on_delete=models.CASCADE,
        related_name="delivery_locations",
        help_text=_(
            "The parent Aggregate Root Job instance mapping this location itinerary."
        ),
    )

    location_type = models.CharField(
        max_length=30, choices=LocationType.choices, db_index=True
    )

    sequence_order = models.PositiveIntegerField(
        default=0,
        help_text=_(
            "Chronological route execution index (e.g., 0 for origin, 1 for transit, 2 for destination)."
        ),
    )

    address_line_1 = models.CharField(max_length=255)
    address_line_2 = models.CharField(max_length=255, blank=True, default="")
    city = models.CharField(max_length=100, db_index=True)
    state_province = models.CharField(max_length=100, blank=True, default="")
    postal_code = models.CharField(max_length=20, blank=True, default="")
    country = models.CharField(max_length=100, db_index=True)

    # Precise Geolocation coordinates for visual logistics route calculation and spatial indices
    latitude = models.DecimalField(
        max_digits=9, decimal_places=6, null=True, blank=True
    )
    longitude = models.DecimalField(
        max_digits=9, decimal_places=6, null=True, blank=True
    )

    contact_person = models.CharField(max_length=150, blank=True, default="")
    contact_phone = models.CharField(max_length=50, blank=True, default="")

    estimated_time = models.DateTimeField(null=True, blank=True, db_index=True)
    actual_time = models.DateTimeField(null=True, blank=True, db_index=True)

    class Meta:
        db_table = "erp_job_delivery_locations"
        ordering = ["sequence_order"]
        indexes = [
            models.Index(fields=["job", "location_type", "sequence_order"]),
        ]
        constraints = [
            models.UniqueConstraint(
                fields=["job", "sequence_order"], name="unique_job_route_sequence"
            ),
            models.CheckConstraint(
                condition=models.Q(location_type__in=LocationType.values),
                name="valid_location_type",
            ),
        ]

    def __str__(self) -> str:
        return f"{self.get_location_type_display()} (#{self.sequence_order}) - {self.city}, {self.country} for Job {self.job.job_id}"
