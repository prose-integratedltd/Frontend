from django.db import transaction
from rest_framework import serializers
from jobs.models.job import Job, JobType, JobStatus
from jobs.models.sea import SeaClearingJob
from jobs.models.air import AirClearingJob
from jobs.models.transport import TransportJob
from jobs.models.packing import PackingMovingJob
from jobs.models.car_hire import CarHireJob
from jobs.models.letter import LetterDeliveryJob

from jobs.api.serializers.sea import SeaClearingSerializer
from jobs.api.serializers.air import AirClearingSerializer
from jobs.api.serializers.transport import TransportSerializer
from jobs.api.serializers.packing import PackingMovingSerializer
from jobs.api.serializers.car_hire import CarHireSerializer
from jobs.api.serializers.letter import LetterDeliverySerializer

from jobs.api.serializers.nested import (
    JobNoteSerializer,
    JobDocumentSerializer,
    JobMediaSerializer,
    JobItemSerializer,
    JobDeliveryLocationSerializer,
)


class JobSerializer(serializers.ModelSerializer):
    """
    Main Aggregate Root Serializer handling unified CRUD operations across
    all specific job types using clean composition and dynamic initialization.
    """

    # Nested related read-only components for uniform payload views
    notes = JobNoteSerializer(many=True, read_only=True)
    documents = JobDocumentSerializer(many=True, read_only=True)
    media_attachments = JobMediaSerializer(many=True, read_only=True)

    # Writable nested components managed via bulk updates/creations
    items = JobItemSerializer(many=True, required=False)
    delivery_locations = JobDeliveryLocationSerializer(many=True, required=False)

    # Polymorphic details fields handled dynamically
    sea_details = SeaClearingSerializer(required=False, allow_null=True)
    air_details = AirClearingSerializer(required=False, allow_null=True)
    transport_details = TransportSerializer(required=False, allow_null=True)
    packing_details = PackingMovingSerializer(required=False, allow_null=True)
    car_hire_details = CarHireSerializer(required=False, allow_null=True)
    letter_details = LetterDeliverySerializer(required=False, allow_null=True)

    # Read-only convenience fields
    created_by_username = serializers.ReadOnlyField(source="created_by.username")
    assigned_to_username = serializers.ReadOnlyField(source="assigned_to.username")

    class Meta:
        model = Job
        fields = [
            "id",
            "job_id",
            "job_type",
            "status",
            "notes",
            "documents",
            "media_attachments",
            "items",
            "delivery_locations",
            "sea_details",
            "air_details",
            "transport_details",
            "packing_details",
            "car_hire_details",
            "letter_details",
            "created_by",
            "created_by_username",
            "assigned_to",
            "assigned_to_username",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "job_id", "created_by", "created_at", "updated_at"]

    def validate(self, attrs):
        """
        Ensures that the input details payload explicitly aligns with the job_type parameter.
        """
        job_type = attrs.get(
            "job_type", self.instance.job_type if self.instance else None
        )

        type_mapping = {
            JobType.SEA_CLEARING: "sea_details",
            JobType.AIR_CLEARING: "air_details",
            JobType.TRANSPORT: "transport_details",
            JobType.PACKING_MOVING: "packing_details",
            JobType.CAR_HIRE: "car_hire_details",
            JobType.LETTER_DELIVERY: "letter_details",
        }

        expected_detail = type_mapping.get(job_type)

        # Ensure details match the job type on creation
        if not self.instance and not attrs.get(expected_detail):
            raise serializers.ValidationError(
                {
                    expected_detail: f"Operational details are required for job type '{job_type}'."
                }
            )

        # Clear out fields that belong to other types to keep data inputs clean
        for k, v in type_mapping.items():
            if v != expected_detail and v in attrs:
                attrs.pop(v)

        return attrs

    @transaction.atomic
    def create(self, validated_data):
        # Extract nested collections
        items_data = validated_data.pop("items", [])
        locations_data = validated_data.pop("delivery_locations", [])

        # Extract operational sub-type details
        sea_data = validated_data.pop("sea_details", None)
        air_data = validated_data.pop("air_details", None)
        transport_data = validated_data.pop("transport_details", None)
        packing_data = validated_data.pop("packing_details", None)
        car_hire_data = validated_data.pop("car_hire_details", None)
        letter_data = validated_data.pop("letter_details", None)

        # Inject context user into creation trail
        validated_data["created_by"] = self.context["request"].user

        # Save base entity root
        job = Job.objects.create(**validated_data)

        # Save specific subtype extensions
        if job.job_type == JobType.SEA_CLEARING and sea_data:
            SeaClearingJob.objects.create(job=job, **sea_data)
        elif job.job_type == JobType.AIR_CLEARING and air_data:
            AirClearingJob.objects.create(job=job, **air_data)
        elif job.job_type == JobType.TRANSPORT and transport_data:
            TransportJob.objects.create(job=job, **transport_data)
        elif job.job_type == JobType.PACKING_MOVING and packing_data:
            PackingMovingJob.objects.create(job=job, **packing_data)
        elif job.job_type == JobType.CAR_HIRE and car_hire_data:
            CarHireJob.objects.create(job=job, **car_hire_data)
        elif job.job_type == JobType.LETTER_DELIVERY and letter_data:
            LetterDeliveryJob.objects.create(job=job, **letter_data)

        # Create child items and routes
        for item in items_data:
            job.items.create(**item)

        for loc in locations_data:
            job.delivery_locations.create(**loc)

        return job

    @transaction.atomic
    def update(self, instance, validated_data):
        items_data = validated_data.pop("items", None)
        locations_data = validated_data.pop("delivery_locations", None)

        sea_data = validated_data.pop("sea_details", None)
        air_data = validated_data.pop("air_details", None)
        transport_data = validated_data.pop("transport_details", None)
        packing_data = validated_data.pop("packing_details", None)
        car_hire_data = validated_data.pop("car_hire_details", None)
        letter_data = validated_data.pop("letter_details", None)

        # Update base fields
        instance.status = validated_data.get("status", instance.status)
        instance.assigned_to = validated_data.get("assigned_to", instance.assigned_to)
        instance.save()

        # Update contextual domain entities down the chain
        if instance.job_type == JobType.SEA_CLEARING and sea_data:
            SeaClearingJob.objects.filter(job=instance).update(**sea_data)
        elif instance.job_type == JobType.AIR_CLEARING and air_data:
            AirClearingJob.objects.filter(job=instance).update(**air_data)
        elif instance.job_type == JobType.TRANSPORT and transport_data:
            TransportJob.objects.filter(job=instance).update(**transport_data)
        elif instance.job_type == JobType.PACKING_MOVING and packing_data:
            PackingMovingJob.objects.filter(job=instance).update(**packing_data)
        elif instance.job_type == JobType.CAR_HIRE and car_hire_data:
            CarHireJob.objects.filter(job=instance).update(**car_hire_data)
        elif instance.job_type == JobType.LETTER_DELIVERY and letter_data:
            LetterDeliveryJob.objects.filter(job=instance).update(**letter_data)

        # Handle full replacement maps for simple child array collections if supplied
        if items_data is not None:
            instance.items.all().delete()
            for item in items_data:
                instance.items.create(**item)

        if locations_data is not None:
            instance.delivery_locations.all().delete()
            for loc in locations_data:
                instance.delivery_locations.create(**loc)

        return instance
