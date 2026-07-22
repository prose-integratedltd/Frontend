# jobs/serializers.py
from django.db import transaction
from rest_framework import serializers

from jobs.models import (
    Job,
    SeaClearingDetails,
    AirClearingDetails,
    TransportationDetails,
    PackingDetails,
    CarHireDetails,
    LetterDeliveryDetails,
    OtherJobDetails,
    Item,
    UpdateLog,
    Note,
    JobDocument,
    JobMedia,
    DeliveryLocation,
)

# ---- Detail serializers (one per job_type) ----


class SeaClearingDetailsSerializer(serializers.ModelSerializer):
    class Meta:
        model = SeaClearingDetails
        exclude = ["id", "job"]


class AirClearingDetailsSerializer(serializers.ModelSerializer):
    class Meta:
        model = AirClearingDetails
        exclude = ["id", "job"]


class TransportationDetailsSerializer(serializers.ModelSerializer):
    class Meta:
        model = TransportationDetails
        exclude = ["id", "job"]


class PackingDetailsSerializer(serializers.ModelSerializer):
    class Meta:
        model = PackingDetails
        exclude = ["id", "job"]


class CarHireDetailsSerializer(serializers.ModelSerializer):
    class Meta:
        model = CarHireDetails
        exclude = ["id", "job"]


class LetterDeliveryDetailsSerializer(serializers.ModelSerializer):
    class Meta:
        model = LetterDeliveryDetails
        exclude = ["id", "job"]


class OtherJobDetailsSerializer(serializers.ModelSerializer):
    class Meta:
        model = OtherJobDetails
        exclude = ["id", "job"]


DETAIL_SERIALIZER_MAP = {
    "sea": SeaClearingDetailsSerializer,
    "air": AirClearingDetailsSerializer,
    "transport": TransportationDetailsSerializer,
    "packing": PackingDetailsSerializer,
    "car_hire": CarHireDetailsSerializer,
    "letter_delivery": LetterDeliveryDetailsSerializer,
    "others": OtherJobDetailsSerializer,
}

DETAIL_MODEL_MAP = {
    "sea": SeaClearingDetails,
    "air": AirClearingDetails,
    "transport": TransportationDetails,
    "packing": PackingDetails,
    "car_hire": CarHireDetails,
    "letter_delivery": LetterDeliveryDetails,
    "others": OtherJobDetails,
}


# ---- Job: list (lean) vs detail (flattened) ----


class JobListSerializer(serializers.ModelSerializer):
    client_name = serializers.CharField(source="client.name", read_only=True)

    class Meta:
        model = Job
        fields = [
            "id",
            "job_id",
            "job_type",
            "client",
            "client_name",
            "status",
            "po_number",
            "invoice_id",
            "created_at",
            "updated_at",
        ]


class JobDetailSerializer(serializers.ModelSerializer):
    class Meta:
        model = Job
        fields = [
            "id",
            "job_id",
            "job_type",
            "client",
            "po_number",
            "invoice_id",
            "status",
            "description",
            "created_by",
            "updated_by",
            "created_at",
            "updated_at",
            "completed_at",
        ]
        read_only_fields = [
            "id",
            "job_id",
            "created_by",
            "updated_by",
            "created_at",
            "updated_at",
        ]

    def to_representation(self, instance):
        data = super().to_representation(instance)
        serializer_cls = DETAIL_SERIALIZER_MAP.get(instance.job_type)
        if serializer_cls and instance.details:
            data.update(serializer_cls(instance.details).data)
        return data

    def to_internal_value(self, data):
        job_type = data.get("job_type") or getattr(self.instance, "job_type", None)
        detail_serializer_cls = DETAIL_SERIALIZER_MAP.get(job_type)

        detail_fields = set()
        if detail_serializer_cls:
            detail_fields = set(detail_serializer_cls().get_fields().keys())

        job_data = {k: v for k, v in data.items() if k not in detail_fields}
        self._detail_data = {k: v for k, v in data.items() if k in detail_fields}
        self._detail_serializer_cls = detail_serializer_cls

        validated = super().to_internal_value(job_data)

        if detail_serializer_cls and self._detail_data:
            detail_serializer = detail_serializer_cls(
                data=self._detail_data, partial=self.partial
            )
            detail_serializer.is_valid(raise_exception=True)
            validated["_detail_validated"] = detail_serializer.validated_data

        return validated

    @transaction.atomic
    def create(self, validated_data):
        detail_data = validated_data.pop("_detail_validated", {})
        job_type = validated_data["job_type"]
        request = self.context.get("request")

        if request and request.user.is_authenticated:
            validated_data["created_by"] = request.user

        job = Job.objects.create(**validated_data)

        detail_model = DETAIL_MODEL_MAP.get(job_type)
        if detail_model:
            detail_model.objects.create(job=job, **detail_data)

        return job

    @transaction.atomic
    def update(self, instance, validated_data):
        detail_data = validated_data.pop("_detail_validated", {})
        request = self.context.get("request")

        if request and request.user.is_authenticated:
            validated_data["updated_by"] = request.user

        instance = super().update(instance, validated_data)

        if detail_data and instance.details:
            for attr, value in detail_data.items():
                setattr(instance.details, attr, value)
            instance.details.save()

        return instance


# ---- Related-model serializers ----


class ItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = Item
        fields = [
            "id",
            "job",
            "description",
            "qty",
            "unit",
            "weight_kg",
            "notes",
            "created_by",
            "created_at",
        ]
        read_only_fields = ["id", "job", "created_by", "created_at"]


class ItemBulkCreateSerializer(serializers.Serializer):
    items = ItemSerializer(many=True)

    def create(self, validated_data):
        job = self.context["job"]
        request = self.context.get("request")
        created_by = request.user if request and request.user.is_authenticated else None

        objs = [
            Item(job=job, created_by=created_by, **item)
            for item in validated_data["items"]
        ]
        return Item.objects.bulk_create(objs)


class UpdateLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = UpdateLog
        fields = [
            "id",
            "job",
            "title",
            "description",
            "created_by",
            "created_at",
            "updated_at",
            "is_milestone",
            "is_completed",
            "is_external",
        ]
        read_only_fields = ["id", "job", "created_by", "created_at", "updated_at"]


class NoteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Note
        fields = ["id", "job", "comment", "created_by", "created_at", "updated_at"]
        read_only_fields = ["id", "job", "created_by", "created_at", "updated_at"]


class JobDocumentSerializer(serializers.ModelSerializer):
    class Meta:
        model = JobDocument
        fields = [
            "id",
            "job",
            "file",
            "title",
            "description",
            "document_type",
            "uploaded_by",
            "uploaded_at",
        ]
        read_only_fields = ["id", "job", "uploaded_by", "uploaded_at"]


class JobMediaSerializer(serializers.ModelSerializer):
    is_image = serializers.BooleanField(read_only=True)
    is_video = serializers.BooleanField(read_only=True)

    class Meta:
        model = JobMedia
        fields = [
            "id",
            "job",
            "file",
            "media_type",
            "caption",
            "title",
            "file_size",
            "mime_type",
            "thumbnail",
            "is_image",
            "is_video",
            "uploaded_by",
            "uploaded_at",
        ]
        read_only_fields = [
            "id",
            "job",
            "media_type",
            "file_size",
            "mime_type",
            "uploaded_by",
            "uploaded_at",
        ]


class DeliveryLocationSerializer(serializers.ModelSerializer):
    class Meta:
        model = DeliveryLocation
        fields = [
            "id",
            "job",
            "item",
            "address",
            "city",
            "state",
            "latitude",
            "longitude",
            "contact_name",
            "contact_phone",
            "is_primary",
            "created_by",
            "created_at",
        ]
        read_only_fields = ["id", "job", "created_by", "created_at"]

    def validate_item(self, value):
        job = self.context.get("job")
        if value and job and value.job_id != job.id:
            raise serializers.ValidationError("Item does not belong to this job.")
        return value
