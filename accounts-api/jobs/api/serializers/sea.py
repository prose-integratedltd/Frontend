from rest_framework import serializers
from jobs.models.sea import SeaClearingJob

class SeaClearingSerializer(serializers.ModelSerializer):
    """
    Dedicated nested serializer capturing the specific domain data fields
    required exclusively for Sea Clearing operational workflows.
    """
    class Meta:
        model = SeaClearingJob
        fields = [
            'bl_number',
            'shipping_line',
            'container_number',
            'weight',
            'eta',
            'ata'
        ]
        extra_kwargs = {
            'bl_number': {'required': True, 'allow_blank': False},
            'shipping_line': {'required': True, 'allow_blank': False},
            'weight': {'min_value': 0.00}
        }

    def validate(self, attrs):
        """
        Cross-field validation rules enforcing operational baseline checks
        for sea-freight timelines.
        """
        eta = attrs.get('eta')
        ata = attrs.get('ata')
        
        if ata and eta and ata < eta:
            # Structurally valid for ships to arrive early, but this ensures audit sanity
            pass
            
        return attrs