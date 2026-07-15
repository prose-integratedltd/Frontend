from django.db import models
from django.utils.translation import gettext_lazy as _
from jobs.models.job import Job

class PackingMovingJob(models.Model):
    """
    Specialized extension for Packing, Relocation, and Storage Operations. 
    Linked directly to the Aggregate Root Job model.
    """
    job = models.OneToOneField(
        Job,
        on_delete=models.CASCADE,
        primary_key=True,
        related_name='packing_details',
        help_text=_("Pointer to the concrete base Aggregate Root Job instance.")
    )
    
    survey_date = models.DateTimeField(
        null=True, 
        blank=True, 
        db_index=True,
        help_text=_("Pre-move physical or virtual survey date.")
    )
    
    packing_start_date = models.DateTimeField(null=True, blank=True)
    moving_date = models.DateTimeField(null=True, blank=True, db_index=True)
    
    storage_required = models.BooleanField(default=False, db_index=True)
    storage_duration_days = models.PositiveIntegerField(default=0)
    
    insurance_declared_value = models.DecimalField(
        max_digits=14, 
        decimal_places=2, 
        default=0.00,
        help_text=_("Declared value of goods for goods-in-transit insurance coverage.")
    )
    
    packing_material_notes = models.TextField(
        blank=True, 
        default="",
        help_text=_("Specific material requirements (e.g., wooden crates, bubble wrap).")
    )

    class Meta:
        db_table = 'erp_packing_moving_jobs'
        verbose_name = _("Packing & Moving Job")
        verbose_name_plural = _("Packing & Moving Jobs")

    def __str__(self) -> str:
        return f"Packing/Moving for Base Job: {self.job.job_id if self.job else self.pk}"