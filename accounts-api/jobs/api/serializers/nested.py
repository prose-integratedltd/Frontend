from rest_framework import serializers
from jobs.models.note import Note
from jobs.models.document import Document
from jobs.models.media import Media
from jobs.models.item import Item
from jobs.models.delivery_location import DeliveryLocation

class JobNoteSerializer(serializers.ModelSerializer):
    author_username = serializers.ReadOnlyField(source='author.username')

    class Meta:
        model = Note
        fields = ['id', 'author', 'author_username', 'content', 'is_internal', 'created_at', 'updated_at']
        read_only_fields = ['id', 'author', 'created_at', 'updated_at']


class JobDocumentSerializer(serializers.ModelSerializer):
    uploaded_by_username = serializers.ReadOnlyField(source='uploaded_by.username')

    class Meta:
        model = Document
        fields = ['id', 'document_type', 'title', 'file_path', 'file_size', 'uploaded_by', 'uploaded_by_username', 'created_at', 'updated_at']
        read_only_fields = ['id', 'file_size', 'uploaded_by', 'created_at', 'updated_at']


class JobMediaSerializer(serializers.ModelSerializer):
    uploaded_by_username = serializers.ReadOnlyField(source='uploaded_by.username')

    class Meta:
        model = Media
        fields = ['id', 'media_type', 'title', 'file_path', 'file_size', 'uploaded_by', 'uploaded_by_username', 'latitude', 'longitude', 'created_at']
        read_only_fields = ['id', 'file_size', 'uploaded_by', 'created_at']


class JobItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = Item
        fields = ['id', 'name', 'sku', 'quantity', 'unit_of_measure', 'weight', 'volume', 'description', 'serial_numbers']
        read_only_fields = ['id']


class JobDeliveryLocationSerializer(serializers.ModelSerializer):
    class Meta:
        model = DeliveryLocation
        fields = [
            'id', 'location_type', 'sequence_order', 'address_line_1', 'address_line_2',
            'city', 'state_province', 'postal_code', 'country', 'latitude', 'longitude',
            'contact_person', 'contact_phone', 'estimated_time', 'actual_time'
        ]
        read_only_fields = ['id']