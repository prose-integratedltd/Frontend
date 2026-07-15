from rest_framework import serializers
from jobs.models.car_hire import CarHireJob

class CarHireSerializer(serializers.ModelSerializer):
    """
    Dedicated nested serializer capturing fleet rental metrics, class 
    requirements, and vehicle provisioning parameters.
    """
    class Meta:
        model = CarHireJob
        fields = [
            'vehicle_class',
            'specific_vehicle_id',
            'start_date',
            'end_date',
            'chauffeur_driven',
            'chauffeur_name',
            'fuel_arrangement'
        ]
        extra_kwargs = {
            'vehicle_class': {'required': True, 'allow_blank': False},
            'start_date': {'required': True},
            'end_date': {'required': True}
        }

    def validate(self, attrs):
        """
        Validates booking schedules and structural chauffeur parameters.
        """
        start_date = attrs.get('start_date')
        end_date = attrs.get('end_date')

        if start_date and end_date and end_date <= start_date:
            raise serializers.ValidationError({
                "end_date": "Rental expiration timestamp must be strictly after the reservation start date."
            })

        chauffeur_driven = attrs.get('chauffeur_driven', True)
        chauffeur_name = attrs.get('chauffeur_name', "")

        if chauffeur_driven and not chauffeur_name.strip():
            raise serializers.ValidationError({
                "chauffeur_name": "A chauffeur name must be assigned if driver services are required."
            })

        return attrs