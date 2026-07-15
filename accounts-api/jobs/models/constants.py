from django.db import models

class JobType(models.TextChoices):
    SEA_CLEARING = "SEA_CLEARING", "Sea Clearing"
    AIR_CLEARING = "AIR_CLEARING", "Air Clearing"
    TRANSPORT = "TRANSPORT", "Transport"
    PACKING_MOVING = "PACKING_MOVING", "Packing & Moving"
    CAR_HIRE = "CAR_HIRE", "Car Hire"
    LETTER_DELIVERY = "LETTER_DELIVERY", "Letter Delivery"

class JobStatus(models.TextChoices):
    PENDING = "PENDING", "Pending"
    IN_PROGRESS = "IN_PROGRESS", "In Progress"
    COMPLETED = "COMPLETED", "Completed"
    CANCELLED = "CANCELLED", "Cancelled"