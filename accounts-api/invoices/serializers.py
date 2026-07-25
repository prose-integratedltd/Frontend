from decimal import Decimal

from rest_framework import serializers

from clients.models import Client
from invoices.models import Invoice


class InvoiceSerializer(serializers.ModelSerializer):
    client_name = serializers.CharField(source="client.client_name", read_only=True)

    class Meta:
        model = Invoice
        fields = [
            "invoice_number",
            "po_number",
            "description",
            "status",
            "created_at",
            "submitted_at",
            "due_date",
            "paid_date",
            "client",
            "client_name",
            "subtotal",
            "vat_rate",
            "vat_amount",
            "amount",
            "currency",
            "created_by",
            "department",
            "job_id",
            "job_type",
        ]
        read_only_fields = [
            "invoice_number",
            "subtotal",
            "vat_rate",
            "vat_amount",
            "created_at",
            "created_by",
        ]

    def validate_amount(self, value):
        if value is None:
            return Decimal("0.00")
        if value < Decimal("0.00"):
            raise serializers.ValidationError("Amount cannot be negative.")
        return value

    def create(self, validated_data):
        request = self.context.get("request")
        if request and request.user.is_authenticated:
            validated_data["created_by"] = request.user

        instance = Invoice(**validated_data)
        instance.save()
        return instance

    def update(self, instance, validated_data):
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        return instance
