from rest_framework import serializers
from jobs.models.packing import PackingMovingJob

class PackingMovingSerializer(serializers.ModelSerializer):
    """
    Dedicated nested serializer capturing operational details for packing,
    crating, site surveys, and relocation management workflows.
    """
    class Meta:
        model = PackingMovingJob
        fields = [
            'survey_date',
            'packing_start_date',
            'moving_date',
            'storage_required',
            'storage_duration_days',
            'insurance_declared_value',
            'packing_material_notes'
        ]
        extra_kwargs = {
            'insurance_declared_value': {'min_value': 0.00},
            'storage_duration_days': {'min_value': 0}
        }

    def validate(self, attrs):
        """
        Validates the sequence of packing operations.
        """
        survey_date = attrs.get('survey_date')
        packing_start_date = attrs.get('packing_start_date')
        moving_date = attrs.get('moving_date')

        if survey_date and packing_start_date and packing_start_date < survey_date:
            raise serializers.ValidationError({
                "packing_start_date": "Packing cannot begin before the pre-move survey is conducted."
            })

        if packing_start_date and moving_date and moving_date < packing_start_date:
            raise serializers.ValidationError({
                "moving_date": "The moving date cannot precede the packing start date."
            })

        storage_required = attrs.get('storage_required', False)
        storage_duration = attrs.get('storage_duration_days', 0)

        if storage_required and storage_duration <= 0:
            raise serializers.ValidationError({
                "storage_duration_days": "Please specify a storage duration greater than 0 days if storage is marked as required."
            })

        return attrs