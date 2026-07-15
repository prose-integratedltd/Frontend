from rest_framework import serializers
from jobs.models.transport import TransportJob

class TransportSerializer(serializers.ModelSerializer):
    """
    Dedicated nested serializer capturing the operational and logistics fields
    required exclusively for Inland Transport and Haulage workflows.
    """
    class Meta:
        model = TransportJob
        fields = [
            'vehicle_type',
            'driver_name',
            'driver_phone',
            'vehicle_registration',
            'tonnage',
            'pickup_date',
            'arrival_date',
            'consignment_note_number'
        ]
        extra_kwargs = {
            'vehicle_type': {'required': True, 'allow_blank': False},
            'tonnage': {'min_value': 0.00}
        }

    def validate(self, attrs):
        """
        Validates logistics chronology checks.
        """
        pickup_date = attrs.get('pickup_date')
        arrival_date = attrs.get('arrival_date')

        if pickup_date and arrival_date and arrival_date < pickup_date:
            raise serializers.ValidationError({
                "arrival_date": "Arrival date cannot be prior to the pickup date."
            })

        return attrs