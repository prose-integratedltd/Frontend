# clients/serializers.py
from rest_framework import serializers

from ..models import Client


class ClientSerializer(serializers.ModelSerializer):
    class Meta:
        model = Client
        fields = [
            "id",
            "client_name",
            "client_address",
            "client_email",
            "is_active",
            "requires_vat",
            "created_by",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_by", "created_at", "updated_at"]


class ClientListSerializer(serializers.ModelSerializer):
    """Lean shape for the jobs table's client_name join."""

    class Meta:
        model = Client
        fields = ["id", "client_name", "client_email", "is_active"]


class ClientOptionSerializer(serializers.ModelSerializer):
    """Shape matches FormFieldConfig's FieldOption { label, value } directly —
    so the frontend optionsLoader needs no mapping step at all."""

    value = serializers.IntegerField(source="id")
    label = serializers.CharField(source="client_name")

    class Meta:
        model = Client
        fields = ["value", "label"]
