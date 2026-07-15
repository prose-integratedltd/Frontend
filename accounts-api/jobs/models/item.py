from django.db import models
from django.utils.translation import gettext_lazy as _
from jobs.models.job import Job

class Item(models.Model):
    """
    Represents cargo lines, inventory pieces, packages, or specific assets 
    associated with a Job (e.g., containers, boxes, or equipment pieces).
    """
    id = models.BigAutoField(primary_key=True)
    
    job = models.ForeignKey(
        Job,
        on_delete=models.CASCADE,
        related_name="items",
        help_text=_("The parent Aggregate Root Job this cargo item belongs to.")
    )
    
    name = models.CharField(max_length=255, db_index=True)
    sku = models.CharField(
        max_length=100, 
        blank=True, 
        default="", 
        db_index=True,
        help_text=_("Stock Keeping Unit if the cargo maps to an inventory catalog.")
    )
    
    quantity = models.PositiveIntegerField(default=1)
    
    unit_of_measure = models.CharField(
        max_length=20, 
        default="PCS",
        help_text=_("Unit of measurement (e.g., PCS, BOXES, PALLETS, KG).")
    )
    
    weight = models.DecimalField(
        max_digits=12, 
        decimal_places=2, 
        default=0.00,
        help_text=_("Weight of a single unit of this item.")
    )
    
    volume = models.DecimalField(
        max_digits=12, 
        decimal_places=4, 
        default=0.00,
        help_text=_("Cubic volume (CBM) of a single unit of this item.")
    )
    
    description = models.TextField(blank=True, default="")
    serial_numbers = models.TextField(
        blank=True, 
        default="", 
        help_text=_("Newline-separated list of serial numbers for high-value asset tracking.")
    )

    class Meta:
        db_table = 'erp_job_items'
        ordering = ['id']
        indexes = [
            models.Index(fields=['job', 'sku']),
        ]

    def __str__(self) -> str:
        return f"{self.quantity} x {self.name} ({self.unit_of_measure}) - Job: {self.job.job_id}"