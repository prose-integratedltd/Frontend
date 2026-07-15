import uuid
from django.db import models
from django.conf import settings
from django.utils.translation import gettext_lazy as _
from jobs.utils.generators import JobNumberGenerator
from jobs.models.constants import JobStatus, JobType
from django.contrib.auth import get_user_model

User = get_user_model()

class Job(models.Model):
    """
    The Aggregate Root model for the entire ERP Jobs system. All specialized job types
    link to this table via a OneToOne relationship. All auxiliary resources (Notes,
    Documents, etc.) maintain a concrete ForeignKey constraint directly to this table.
    """

    id = models.BigAutoField(primary_key=True)

    # Unique business identifier generated explicitly by the JobNumberGenerator service layer
    job_id = models.CharField(
        max_length=30,
        unique=True,
        db_index=True,
        help_text=_(
            "Unique system-generated alphanumeric invoice/job identification string."
        ),
    )

    job_type = models.CharField(max_length=20, choices=JobType.choices, db_index=True)

    status = models.CharField(
        max_length=20,
        choices=JobStatus.choices,
        default=JobStatus.PENDING,
        db_index=True,
    )

    # Stand-in representations for core ERP cross-module entities (ForeignKeys mapped to structural placeholders)
    client_id = models.PositiveIntegerField(
        db_index=True, help_text=_("ID reference to the core Accounts/Client module.")
    )
    invoice_id = models.PositiveIntegerField(
        null=True,
        blank=True,
        db_index=True,
        help_text=_("ID reference to the core Finance/Invoice module."),
    )
    department_id = models.PositiveIntegerField(
        db_index=True, help_text=_("ID reference to the core HR/Department module."), null=True
    )
    rfq_id = models.PositiveIntegerField(
        null=True,
        blank=True,
        db_index=True,
        help_text=_("ID reference to the Procurement/RFQ module."),
    )

    category = models.CharField(max_length=50, blank=True, default="")
    po_number = models.CharField(max_length=50, blank=True, default="", db_index=True)
    description = models.TextField(blank=True, default="")

    # Audit Metrics
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)
    completed_at = models.DateTimeField(null=True, blank=True, db_index=True)
    assigned_to = models.ForeignKey(User, null=True, blank=True, on_delete=models.SET_NULL)

    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="created_jobs"
    )

    class Meta:
        db_table = "erp_jobs"
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["status", "job_type"]),
            models.Index(fields=["client_id", "status"]),
        ]
        constraints = [
            models.CheckConstraint(
                condition=models.Q(status__in=JobStatus.values), name="valid_job_status"
            ),
            models.CheckConstraint(
                condition=models.Q(job_type__in=JobType.values), name="valid_job_type"
            ),
        ]

    def save(self, *args, **kwargs):
        """
        Overrides the standard save lifecycle to guarantee a unique,
        prefixed tracking number is assigned to the aggregate root
        before persistence.
        """
        if not self.job_id:
            # Pass self.__class__ dynamically to avoid circular import issues
            # with the generator utility.
            self.job_id = JobNumberGenerator.generate_unique_number(
                job_type=self.job_type, model_class=self.__class__
            )

        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return f"{self.job_id} ({self.get_job_type_display()}) - {self.status}"
