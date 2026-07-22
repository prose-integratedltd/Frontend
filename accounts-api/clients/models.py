from django.db import models
from django.contrib.auth import get_user_model


User = get_user_model()


class Client(models.Model):
    client_name = models.CharField(max_length=200)
    client_address = models.TextField(blank=True, null=True)
    client_email = models.EmailField(unique=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    is_active = models.BooleanField(default=True)
    requires_vat = models.BooleanField(default=True)
    created_by = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="created_clients",
    )

    class Meta:
        db_table = "clients"
        verbose_name = "Client"
        verbose_name_plural = "Clients"

    def __str__(self):
        return self.client_name
