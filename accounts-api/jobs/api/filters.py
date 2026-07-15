# jobs/api/filters.py

import django_filters
from jobs.models.job import Job


class JobFilter(django_filters.FilterSet):
    created_after = django_filters.IsoDateTimeFilter(
        field_name="created_at",
        lookup_expr="gte",
    )

    created_before = django_filters.IsoDateTimeFilter(
        field_name="created_at",
        lookup_expr="lte",
    )

    class Meta:
        model = Job
        fields = [
            "job_type",
            "status",
            "assigned_to",
        ]