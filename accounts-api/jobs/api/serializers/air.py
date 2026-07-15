from rest_framework import serializers
from jobs.models.air import AirClearingJob


class AirClearingSerializer(serializers.ModelSerializer):
    """
    Dedicated nested serializer capturing the specific domain data fields
    required exclusively for Air Freight clearing operational workflows.
    """

    class Meta:
        model = AirClearingJob
        fields = [
            "awb_number",
            "airline",
            "flight_number",
            "chargeable_weight",
            "airport_of_departure",
            "airport_of_destination",
            "etd",
            "eta",
            "ata",
        ]
        extra_kwargs = {
            "awb_number": {"required": True, "allow_blank": False},
            "airline": {"required": True, "allow_blank": False},
            "airport_of_departure": {"required": True, "allow_blank": False},
            "airport_of_destination": {"required": True, "allow_blank": False},
            "chargeable_weight": {"min_value": 0.00},
        }

    def validate(self, attrs):
        """
        Cross-field temporal validation enforcing logical progression of air transit.
        """
        etd = attrs.get("etd")
        eta = attrs.get("eta")

        if etd and eta and eta < etd:
            raise serializers.ValidationError(
                {
                    "eta": "Estimated Time of Arrival (ETA) cannot be before Estimated Time of Departure (ETD)."
                }
            )

        return attrs
