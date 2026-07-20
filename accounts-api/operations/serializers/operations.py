from rest_framework import serializers
from django.contrib.auth import get_user_model
from jobs.models.job import Job
from jobs.models.constants import JobStatus, JobType
from jobs.models.delivery_location import DeliveryLocation

User = get_user_model()


class UserSummarySerializer(serializers.ModelSerializer):
    """Slimmed down user serializer to optimize transmission payloads."""
    full_name = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ['id', 'full_name', 'email']

    def get_full_name(self, obj) -> str:
        return obj.get_full_name() or obj.username


class ExecutiveSummarySerializer(serializers.Serializer):
    total_jobs = serializers.IntegerField()
    open_jobs = serializers.IntegerField()
    completed_jobs = serializers.IntegerField()
    cancelled_jobs = serializers.IntegerField()
    jobs_today = serializers.IntegerField()
    jobs_this_month = serializers.IntegerField()
    avg_completion_time_hours = serializers.FloatField()
    growth_percentage = serializers.FloatField()
    sla_compliance_percentage = serializers.FloatField()
    revenue_usd = serializers.FloatField()
    outstanding_invoices_usd = serializers.FloatField()
    warehouse_capacity_occupied_pct = serializers.FloatField()
    fleet_utilization_pct = serializers.FloatField()
    employees_active_count = serializers.IntegerField()


class PipelineStageSerializer(serializers.Serializer):
    stage = serializers.CharField()
    display_name = serializers.CharField()
    job_count = serializers.IntegerField()
    average_time_hours = serializers.FloatField()
    delayed_jobs = serializers.IntegerField()


class SLAMetricsSerializer(serializers.Serializer):
    total_jobs_evaluated = serializers.IntegerField()
    sla_compliance_percentage = serializers.FloatField()
    jobs_breached = serializers.IntegerField()
    jobs_approaching = serializers.IntegerField()


class HeatmapElementSerializer(serializers.Serializer):
    hour = serializers.IntegerField()
    day_of_week = serializers.IntegerField()
    job_count = serializers.IntegerField()


class DepartmentPerformanceSerializer(serializers.Serializer):
    department_id = serializers.IntegerField(allow_null=True)
    total_jobs = serializers.IntegerField()
    completed_jobs = serializers.IntegerField()
    pending_jobs = serializers.IntegerField()
    avg_duration_hours = serializers.FloatField(allow_null=True)


class DeliveryLocationMapSerializer(serializers.ModelSerializer):
    """Maps coordinates and itinerary sequences cleanly for high-speed map layers."""
    job_id_str = serializers.CharField(source='job.job_id', read_only=True)
    job_status = serializers.CharField(source='job.status', read_only=True)
    job_type = serializers.CharField(source='job.job_type', read_only=True)

    class Meta:
        model = DeliveryLocation
        fields = [
            'id', 'job_id', 'job_id_str', 'job_status', 'job_type', 
            'location_type', 'sequence_order', 'city', 'country', 
            'latitude', 'longitude', 'estimated_time', 'actual_time'
        ]


class OICJobTableSerializer(serializers.ModelSerializer):
    """Highly optimized list serializer to fill the main OIC TanStack table matrix."""
    assigned_to = UserSummarySerializer(read_only=True)
    created_by = UserSummarySerializer(read_only=True)
    document_count = serializers.IntegerField(source='documents.count', read_only=True)
    media_count = serializers.IntegerField(source='media_attachments.count', read_only=True)

    class Meta:
        model = Job
        fields = [
            'id', 'job_id', 'job_type', 'status', 'client_id', 'invoice_id', 
            'department_id', 'rfq_id', 'category', 'po_number', 
            'created_at', 'updated_at', 'completed_at', 'assigned_to', 
            'created_by', 'document_count', 'media_count'
        ]


class SystemHealthSerializer(serializers.Serializer):
    api_gateway = serializers.CharField()
    database_postgresql = serializers.CharField()
    cache_redis = serializers.CharField()
    celery_workers = serializers.CharField()
    django_channels_websocket = serializers.CharField()
    s3_cloud_storage = serializers.CharField()
    background_workers_active = serializers.IntegerField()
    response_time_ms = serializers.IntegerField()


class EnvironmentalMetricsSerializer(serializers.Serializer):
    status = serializers.CharField()
    impact_level = serializers.CharField()
    conditions = serializers.CharField(required=False)
    incident_report = serializers.CharField(required=False)
    affected_routes_count = serializers.IntegerField(required=False)
    average_delay_minutes = serializers.IntegerField(required=False)
    temperature_celsius = serializers.FloatField(required=False)
    wind_speed_kmh = serializers.FloatField(required=False)
    active_bottlenecks = serializers.IntegerField(required=False)


class AIInsightCardSerializer(serializers.Serializer):
    id = serializers.CharField()
    category = serializers.CharField()
    confidence_score = serializers.FloatField()
    title = serializers.CharField()
    description = serializers.CharField()


class OICAlertSerializer(serializers.Serializer):
    id = serializers.CharField()
    severity = serializers.CharField()
    type = serializers.CharField()
    message = serializers.CharField()
    timestamp = serializers.DateTimeField()