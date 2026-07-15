from rest_framework import serializers
from jobs.models.letter import LetterDeliveryJob

class LetterDeliverySerializer(serializers.ModelSerializer):
    """
    Dedicated nested serializer capturing corporate courier, registered mail,
    and secure document dispatch metrics.
    """
    class Meta:
        model = LetterDeliveryJob
        fields = [
            'recipient_name',
            'recipient_contact',
            'delivery_urgency',
            'tracking_number',
            'requires_signature',
            'received_by',
            'signature_timestamp'
        ]
        extra_kwargs = {
            'recipient_name': {'required': True, 'allow_blank': False},
            'tracking_number': {'required': True, 'allow_blank': False},
            'delivery_urgency': {'required': True}
        }

    def validate(self, attrs):
        """
        Validates closure constraints regarding delivery receipt confirmation metrics.
        """
        received_by = attrs.get('received_by', "")
        signature_timestamp = attrs.get('signature_timestamp')

        if signature_timestamp and not received_by.strip():
            raise serializers.ValidationError({
                "received_by": "The identity of the receiving party must be captured if signed."
            })

        return attrs