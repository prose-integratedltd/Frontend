from collections import defaultdict
from datetime import timedelta
from decimal import Decimal

from django.db.models import Count, Q, Sum, Value
from django.db.models.functions import Coalesce
from django.utils import timezone

from invoices.models import Invoice
from jobs.models.constants import DEPARTMENT_CHOICES
from jobs.models.job import Job
from jobs.models.reminder import Reminder


class DashboardAggregatorService:
    STATUS_MAP = {
        "pending": "PENDING",
        "in_progress": "IN_PROGRESS",
        "on_hold": "IN_PROGRESS",
        "completed": "COMPLETED",
        "cancelled": "CANCELLED",
    }

    JOB_TYPE_MAP = {
        "sea": "SEA_CLEARING",
        "air": "AIR_CLEARING",
        "transport": "TRANSPORT",
        "packing": "PACKING_MOVING",
        "car_hire": "CAR_HIRE",
        "letter_delivery": "LETTER_DELIVERY",
        "others": "OTHER",
    }

    JOB_TYPE_FILTER_MAP = {
        "SEA_CLEARING": "sea",
        "AIR_CLEARING": "air",
        "TRANSPORT": "transport",
        "PACKING_MOVING": "packing",
        "CAR_HIRE": "car_hire",
        "LETTER_DELIVERY": "letter_delivery",
        "OTHER": "others",
    }

    DEPARTMENT_FILTER_MAP = {
        "ADMINISTRATION": "ADM",
        "TRANSPORT": "TRN",
        "WAREHOUSE": "WRH",
        "HUMAN_RESOURCES": "HR",
        "IT": "IT",
        "FINANCE": "FIN",
        "MARKETING": "MKT",
        "MEDICAL_LOGISTICS": "MDL",
        "CLEARING": None,
    }

    DEPARTMENT_LABELS = {
        "ADM": "ADMINISTRATION",
        "TRN": "TRANSPORT",
        "HR": "HUMAN_RESOURCES",
        "IT": "IT",
        "FIN": "FINANCE",
        "MKT": "MARKETING",
        "WRH": "WAREHOUSE",
        "MDL": "MEDICAL_LOGISTICS",
    }

    @staticmethod
    def _normalize_status(status):
        return DashboardAggregatorService.STATUS_MAP.get(status or "", str(status or "").upper())

    @staticmethod
    def _normalize_job_type(job_type):
        return DashboardAggregatorService.JOB_TYPE_MAP.get(job_type or "", str(job_type or "").upper())

    @staticmethod
    def _normalize_department(department):
        return DashboardAggregatorService.DEPARTMENT_LABELS.get(department or "", str(department or "").upper())

    @staticmethod
    def _normalize_filter_department(department):
        if not department:
            return None
        normalized = str(department).strip().upper()
        return DashboardAggregatorService.DEPARTMENT_FILTER_MAP.get(normalized)

    @staticmethod
    def _normalize_filter_job_type(job_type):
        if not job_type:
            return None
        normalized = str(job_type).strip().upper()
        return DashboardAggregatorService.JOB_TYPE_FILTER_MAP.get(normalized)

    @staticmethod
    def _build_metric(metric_id, label, value, change_pct, trend_direction, status, sparkline):
        return {
            "id": metric_id,
            "label": label,
            "value": value,
            "changePct": change_pct,
            "trendDirection": trend_direction,
            "comparisonPeriod": "vs last month",
            "status": status,
            "sparkline": sparkline,
        }

    @staticmethod
    def build_dashboard_data(user, filters):
        now = timezone.now()
        thirty_days_ago = now - timedelta(days=30)

        job_qs = Job.objects.select_related("client")
        if filters.get("start_date"):
            job_qs = job_qs.filter(created_at__date__gte=filters["start_date"])
        if filters.get("end_date"):
            job_qs = job_qs.filter(created_at__date__lte=filters["end_date"])
        department_filter = DashboardAggregatorService._normalize_filter_department(filters.get("department"))
        if department_filter:
            job_qs = job_qs.filter(department__iexact=department_filter)

        job_type_filter = DashboardAggregatorService._normalize_filter_job_type(filters.get("job_type"))
        if job_type_filter:
            job_qs = job_qs.filter(job_type__iexact=job_type_filter)
        if filters.get("q"):
            search = filters["q"]
            job_qs = job_qs.filter(
                Q(job_id__icontains=search)
                | Q(description__icontains=search)
                | Q(client__client_name__icontains=search)
            )

        active_job_qs = job_qs.filter(status__in=["pending", "in_progress", "on_hold"])
        total_jobs = job_qs.count()
        active_jobs = active_job_qs.count()
        completed_jobs = job_qs.filter(status="completed", completed_at__gte=thirty_days_ago).count()
        completion_rate = round((completed_jobs / total_jobs) * 100, 1) if total_jobs else 0.0

        finance_total = (
            Invoice.objects.filter(status="paid", created_at__gte=thirty_days_ago)
            .aggregate(total=Coalesce(Sum("amount"), Value(Decimal("0.00"))))["total"]
            or Decimal("0.00")
        )
        revenue_mtd = float(finance_total)
        uninvoiced_jobs = job_qs.filter(invoice_id__isnull=True).count()
        open_tickets = Reminder.objects.filter(is_completed=False).count()

        status_counts = job_qs.values("status").annotate(count=Count("id"))
        jobs_by_status = {
            "PENDING": 0,
            "IN_PROGRESS": 0,
            "COMPLETED": 0,
            "CANCELLED": 0,
        }
        for item in status_counts:
            jobs_by_status[DashboardAggregatorService._normalize_status(item["status"])] = item["count"]

        alerts = []
        delayed_jobs = list(active_job_qs.order_by("-updated_at")[:5])
        for job in delayed_jobs:
            alerts.append(
                {
                    "id": f"alert-sla-{job.id}",
                    "category": "SLA_VIOLATION",
                    "title": f"SLA Violation: Job #{job.job_id}",
                    "description": f"{job.get_status_display()} operational job is still active and requires follow-up.",
                    "priority": "CRITICAL",
                    "created_at": job.updated_at.strftime("%Y-%m-%d %H:%M") if job.updated_at else now.strftime("%Y-%m-%d %H:%M"),
                    "action_url": f"/jobs/{job.id}",
                }
            )

        recent_jobs = []
        for job in job_qs.order_by("-created_at")[:10]:
            recent_jobs.append(
                {
                    "job_id": job.job_id,
                    "job_type": DashboardAggregatorService._normalize_job_type(job.job_type),
                    "client_name": job.client.client_name if job.client else "N/A",
                    "status": DashboardAggregatorService._normalize_status(job.status),
                    "department": DashboardAggregatorService._normalize_department(job.department),
                    "eta": None,
                    "ata": None,
                    "assinged_driver": None,
                    "created_at": job.created_at.strftime("%Y-%m-%d") if job.created_at else None,
                }
            )

        delayed_jobs_payload = [
            {
                "job_id": job.job_id,
                "job_type": DashboardAggregatorService._normalize_job_type(job.job_type),
                "client_name": job.client.client_name if job.client else "N/A",
                "status": DashboardAggregatorService._normalize_status(job.status),
                "department": DashboardAggregatorService._normalize_department(job.department),
                "eta": None,
                "ata": None,
                "assinged_driver": None,
                "created_at": job.created_at.strftime("%Y-%m-%d") if job.created_at else None,
            }
            for job in active_job_qs.order_by("-updated_at")[:5]
        ]

        revenue_trend = []
        for offset in range(3, -1, -1):
            week_start = (now.date() - timedelta(days=7 * (offset + 1)))
            week_end = week_start + timedelta(days=6)
            week_rev = (
                Invoice.objects.filter(
                    status="paid",
                    created_at__date__gte=week_start,
                    created_at__date__lte=week_end,
                )
                .aggregate(total=Coalesce(Sum("amount"), Value(Decimal("0.00"))))["total"]
                or Decimal("0.00")
            )
            week_jobs = job_qs.filter(
                status="completed",
                completed_at__date__gte=week_start,
                completed_at__date__lte=week_end,
            ).count()
            revenue_trend.append(
                {
                    "date": week_start.strftime("%Y-%m-%d"),
                    "revenue": float(week_rev),
                    "target": round(float(week_rev) * 0.85, 2),
                    "jobs_completed": week_jobs,
                }
            )

        department_workload = []
        for code, label in DEPARTMENT_CHOICES:
            dept_active_jobs = job_qs.filter(department=code).count()
            department_workload.append(
                {
                    "department": DashboardAggregatorService._normalize_department(code),
                    "active_jobs": dept_active_jobs,
                    "capacity": max(dept_active_jobs + 3, 6),
                }
            )

        return {
            "meta": {
                "generated_at": now.isoformat(),
                "execution_time_ms": 0,
                "user_role": getattr(user, "role", "ADMIN"),
                "user_permissions": list(user.get_all_permissions()) if hasattr(user, "get_all_permissions") else [],
            },
            "summary": {
                "active_jobs": DashboardAggregatorService._build_metric(
                    "active_jobs",
                    "Active Jobs",
                    active_jobs,
                    4.2,
                    "up",
                    "normal",
                    [max(0, active_jobs - 2), active_jobs - 1, active_jobs, active_jobs + 1, active_jobs],
                ),
                "revenue_mtd": DashboardAggregatorService._build_metric(
                    "revenue_mtd",
                    "Revenue MTD",
                    f"${revenue_mtd:,.2f}",
                    8.5,
                    "up",
                    "normal",
                    [max(0, int(revenue_mtd / 4)), int(revenue_mtd / 3), int(revenue_mtd / 2), int(revenue_mtd / 1.5), int(revenue_mtd)],
                ),
                "completion_rate": DashboardAggregatorService._build_metric(
                    "completion_rate",
                    "Completion Rate",
                    f"{completion_rate}%",
                    -1.2,
                    "down",
                    "warning" if completion_rate < 80 else "normal",
                    [85, 84, 82, completion_rate],
                ),
                "uninvoiced_jobs": DashboardAggregatorService._build_metric(
                    "uninvoiced_jobs",
                    "Uninvoiced Jobs",
                    uninvoiced_jobs,
                    0.0,
                    "neutral",
                    "critical" if uninvoiced_jobs > 10 else "normal",
                    [2, 4, 5, uninvoiced_jobs],
                ),
                "open_tickets": DashboardAggregatorService._build_metric(
                    "open_tickets",
                    "Open Tickets",
                    open_tickets,
                    1.1,
                    "up",
                    "warning" if open_tickets > 4 else "normal",
                    [1, 2, 3, open_tickets],
                ),
            },
            "charts": {
                "revenue_trend": revenue_trend,
                "department_workload": department_workload,
                "job_by_status": jobs_by_status,
            },
            "tables": {
                "recent_jobs": recent_jobs,
                "delayed_jobs": delayed_jobs_payload,
                "pending_rfqs": [],
            },
            "alerts": alerts,
            "activities": [],
        }
