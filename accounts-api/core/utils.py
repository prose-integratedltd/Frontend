
from django.db import models
from django.db.models import Q
from django.utils import timezone

from core.models import VatRate

def get_current_vat_rate():
    now = timezone.now()
    return (
        VatRate.objects.filter(start_date__lte=now)
        .filter(models.Q(end_date__isnull=True) | models.Q(end_date__gte=now))
        .first()
    )