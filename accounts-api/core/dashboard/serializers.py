from rest_framework import serializers


class DashboardFilterSerializer(serializers.Serializer):
    start_date = serializers.DateField(required=False, allow_null=True)
    end_date = serializers.DateField(required=False, allow_null=True)
    department = serializers.CharField(required=False, allow_blank=True, trim_whitespace=True)
    job_type = serializers.CharField(required=False, allow_blank=True, trim_whitespace=True)
    location = serializers.CharField(required=False, allow_blank=True, trim_whitespace=True)
    q = serializers.CharField(required=False, allow_blank=True, trim_whitespace=True)