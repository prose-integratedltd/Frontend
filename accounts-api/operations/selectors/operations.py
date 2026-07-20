from datetime import datetime, timedelta
from django.db.models import (
    Count, Avg, Sum, Q, F, Case, When, Value, DecimalField, IntegerField, 
    ExpressionWrapper, DurationField, OuterRef, Subquery, Exists, Window
)
from django.db.models.functions import Coalesce, TruncDay, TruncWeek, TruncMonth
from django.utils import timezone
from django.contrib.auth import get_user_model
from jobs.models.job import Job
from jobs.models.constants import JobStatus, JobType
from jobs.models.delivery_location import DeliveryLocation, LocationType
from jobs.models.document import Document
from jobs.models.media import Media
from django.db.models.functions import ExtractHour, ExtractWeekDay
User = get_user_model()


class OperationsSelector:
    """
    Optimized Selectors for the Operations Intelligence Center (OIC).
    Designed to fetch structured metrics for the 25+ specialized widgets on the OIC.
    Highly optimized for datasets exceeding 100,000+ jobs.
    """

    @staticmethod
    def apply_filters(queryset, filters: dict):
        """
        Applies shared global filters dynamically across OIC selectors.
        Supported Filters:
            - date_from (datetime)
            - date_to (datetime)
            - department_id (int)
            - client_id (int)
            - job_type (str/list)
            - assigned_to_id (int)
            - status (str/list)
        """
        if not filters:
            return queryset

        if filters.get("date_from"):
            queryset = queryset.filter(created_at__gte=filters["date_from"])
        if filters.get("date_to"):
            queryset = queryset.filter(created_at__lte=filters["date_to"])
        if filters.get("department_id"):
            queryset = queryset.filter(department_id=filters["department_id"])
        if filters.get("client_id"):
            queryset = queryset.filter(client_id=filters["client_id"])
        if filters.get("job_type"):
            job_types = filters["job_type"]
            if isinstance(job_types, list):
                queryset = queryset.filter(job_type__in=job_types)
            else:
                queryset = queryset.filter(job_type=job_types)
        if filters.get("assigned_to_id"):
            queryset = queryset.filter(assigned_to_id=filters["assigned_to_id"])
        if filters.get("status"):
            statuses = filters["status"]
            if isinstance(statuses, list):
                queryset = queryset.filter(status__in=statuses)
            else:
                queryset = queryset.filter(status=filters["status"])

        return queryset

    @classmethod
    def get_executive_summary(cls, filters: dict = None) -> dict:
        """
        Calculates high-level organizational KPIs for the Executive Overview widget.
        Uses aggregate coalescing to return safe, index-scanned metrics.
        """
        now = timezone.now()
        start_of_day = now.replace(hour=0, minute=0, second=0, microsecond=0)
        start_of_month = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)

        # Base querysets for calculations
        base_qs = cls.apply_filters(Job.objects.all(), filters)
        jobs_today_qs = base_qs.filter(created_at__gte=start_of_day)
        jobs_this_month_qs = base_qs.filter(created_at__gte=start_of_month)

        # Growth Comparison: This Month vs Last Month
        last_month_start = (start_of_month - timedelta(days=1)).replace(day=1)
        last_month_end = start_of_month - timedelta(microseconds=1)
        prev_month_count = cls.apply_filters(
            Job.objects.filter(created_at__range=(last_month_start, last_month_end)),
            filters
        ).count()
        
        this_month_count = jobs_this_month_qs.count()
        growth_percentage = 0.0
        if prev_month_count > 0:
            growth_percentage = round(((this_month_count - prev_month_count) / prev_month_count) * 100, 2)

        # Average Completion Duration for Completed Jobs
        avg_completion_expr = ExpressionWrapper(
            F('completed_at') - F('created_at'),
            output_field=DurationField()
        )
        completed_duration_query = base_qs.filter(
            status=JobStatus.COMPLETED,
            completed_at__isnull=False
        ).annotate(duration=avg_completion_expr).aggregate(avg_duration=Avg('duration'))

        avg_duration = completed_duration_query.get('avg_duration')
        avg_completion_hours = round(avg_duration.total_seconds() / 3600, 1) if avg_duration else 0.0

        # Run aggregate calculations over the single scan-efficient filtered set
        metrics = base_qs.aggregate(
            total_jobs=Count('id'),
            open_jobs=Count('id', filter=Q(status=JobStatus.IN_PROGRESS)),
            completed_jobs=Count('id', filter=Q(status=JobStatus.COMPLETED)),
            cancelled_jobs=Count('id', filter=Q(status=JobStatus.CANCELLED)),
            pending_jobs=Count('id', filter=Q(status=JobStatus.PENDING)),
        )

        return {
            "total_jobs": metrics["total_jobs"] or 0,
            "open_jobs": metrics["open_jobs"] or 0,
            "completed_jobs": metrics["completed_jobs"] or 0,
            "cancelled_jobs": metrics["cancelled_jobs"] or 0,
            "jobs_today": jobs_today_qs.count(),
            "jobs_this_month": this_month_count,
            "avg_completion_time_hours": avg_completion_hours,
            "growth_percentage": growth_percentage,
        }

    @classmethod
    def get_pipeline_breakdown(cls, filters: dict = None) -> list:
        """
        Calculates operational pipelines split across physical and legal milestones.
        Leverages fast index aggregation over stages.
        """
        base_qs = cls.apply_filters(Job.objects.all(), filters)
        
        # Subquery to identify if a job has missing required documentation
        docs_subquery = Document.objects.filter(job=OuterRef('pk'))
        
        pipeline_stages = base_qs.values('status', 'job_type').annotate(
            job_count=Count('id'),
            missing_documents_count=Count('id', filter=~Exists(docs_subquery)),
        ).order_by('status', 'job_type')

        return list(pipeline_stages)

    @classmethod
    def get_sla_metrics(cls, filters: dict = None) -> dict:
        """
        Evaluates Service Level Agreement metrics based on job durations 
        compared against type-specific standard operations baselines.
        """
        base_qs = cls.apply_filters(Job.objects.all(), filters)

        # Baseline definitions in hours mapped per type
        sla_definition = Case(
            When(job_type=JobType.AIR_CLEARING, then=Value(24)),
            When(job_type=JobType.SEA_CLEARING, then=Value(72)),
            When(job_type=JobType.TRANSPORT, then=Value(48)),
            When(job_type=JobType.CAR_HIRE, then=Value(12)),
            When(job_type=JobType.LETTER_DELIVERY, then=Value(6)),
            When(job_type=JobType.PACKING_MOVING, then=Value(96)),
            default=Value(48),
            output_field=IntegerField()
        )

        annotated_jobs = base_qs.annotate(
            sla_limit_hours=sla_definition,
            actual_duration_hours=ExpressionWrapper(
                (Coalesce(F('completed_at'), timezone.now()) - F('created_at')) / timedelta(hours=1),
                output_field=DecimalField()
            )
        )

        sla_aggregates = annotated_jobs.aggregate(
            total=Count('id'),
            breached=Count('id', filter=Q(actual_duration_hours__gt=F('sla_limit_hours'))),
            approaching=Count('id', filter=Q(
                actual_duration_hours__gte=F('sla_limit_hours') * 0.8,
                actual_duration_hours__lte=F('sla_limit_hours'),
                status__in=[JobStatus.PENDING, JobStatus.IN_PROGRESS]
            ))
        )

        total = sla_aggregates['total'] or 1
        breached = sla_aggregates['breached'] or 0
        compliance_pct = round(((total - breached) / total) * 100, 2)

        return {
            "total_jobs_evaluated": total,
            "sla_compliance_percentage": compliance_pct,
            "jobs_breached": breached,
            "jobs_approaching": sla_aggregates['approaching'] or 0
        }

    # @classmethod
    # def get_hourly_heatmap(cls, filters: dict = None) -> list:
    #     """
    #     Returns load volume aggregated by hour of the day and day of the week
    #     to trace spatial performance patterns over a historical spectrum.
    #     """
    #     base_qs = cls.apply_filters(Job.objects.all(), filters)
        
    #     # Pull PostgreSQL-specific date extractions using native fields
    #     heatmap_data = base_qs.extra(
    #         select={
    #             'hour': "EXTRACT(HOUR FROM created_at)",
    #             'day_of_week': "EXTRACT(ISODOW FROM created_at)"
    #         }
    #     ).values('hour', 'day_of_week').annotate(
    #         job_count=Count('id')
    #     ).order_by('day_of_week', 'hour')

    #     return list(heatmap_data)

    @classmethod
    def get_hourly_heatmap(filters):
        queryset = Job.objects.all()
        
        # ... Apply your filter logic here (e.g., date_from, department_id) ...
        # if filters.get('department_id'):
        #     queryset = queryset.filter(department_id=filters['department_id'])

        # Use Django's cross-database Extract functions
        heatmap_data = (
            queryset.annotate(
                # ExtractHour handles the extraction cleanly across SQLite & Postgres
                hour=ExtractHour('created_at'),
                # ExtractWeekDay returns 1 (Sunday) to 7 (Saturday) depending on DB
                day_of_week=ExtractWeekDay('created_at')
            )
            .values('hour', 'day_of_week')
            .annotate(job_count=Count('id'))
            .order_index('day_of_week', 'hour')
        )
        
        return list(heatmap_data)

    @classmethod
    def get_department_performance(cls, filters: dict = None) -> list:
        """
        Ranks system departments based on operational execution capabilities,
        volume completions, and efficiency percentages.
        """
        base_qs = cls.apply_filters(Job.objects.all(), filters)

        perf_data = base_qs.values('department_id').annotate(
            total_jobs=Count('id'),
            completed_jobs=Count('id', filter=Q(status=JobStatus.COMPLETED)),
            pending_jobs=Count('id', filter=Q(status__in=[JobStatus.PENDING, JobStatus.IN_PROGRESS])),
            avg_duration_hours=Avg(
                ExpressionWrapper(
                    (F('completed_at') - F('created_at')) / timedelta(hours=1),
                    output_field=DecimalField()
                ),
                filter=Q(status=JobStatus.COMPLETED)
            )
        ).order_by('-total_jobs')

        return list(perf_data)

    @classmethod
    def get_recent_jobs_list(cls, filters: dict = None, limit: int = 15) -> list:
        """
        Fetches an optimized recent job list with prefetched relationships 
        and sequential route maps for real-time tracking inside TanStack tables.
        """
        queryset = cls.apply_filters(Job.objects.all(), filters)
        
        return queryset.select_related(
            'assigned_to', 'created_by'
        ).prefetch_related(
            'delivery_locations', 'documents', 'media_attachments'
        ).order_by('-created_at')[:limit]

    @classmethod
    def get_live_map_vectors(cls, filters: dict = None) -> list:
        """
        Fetches coordinates and real-time status attributes of operational routes 
        optimized for high-load rendering with Leaflet clusters.
        """
        base_qs = cls.apply_filters(Job.objects.all(), filters)
        
        # Only evaluate locations that contain valid coordinate points
        locations = DeliveryLocation.objects.filter(
            job__in=base_qs,
            latitude__isnull=False,
            longitude__isnull=False
        ).select_related('job').order_by('job_id', 'sequence_order')

        return list(locations)