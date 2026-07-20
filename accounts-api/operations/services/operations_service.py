import logging
import json
import random
from typing import Dict, Any, List
from django.core.cache import cache
from django.utils import timezone
from django.conf import settings
from jobs.models.job import Job
from operations.selectors.operations import OperationsSelector
from jobs.models.constants import JobStatus, JobType

logger = logging.getLogger(__name__)


class OperationsService:
    """
    Business logic layer for the Operations Intelligence Center (OIC).
    Responsible for data consolidation, Redis caching orchestrations, 
    and mock calculations for AI/External integration endpoints.
    """

    CACHE_TTL_SHORT = 60          # 1 minute for rapid updates (Live Feed, Map, Alert)
    CACHE_TTL_MEDIUM = 300        # 5 minutes for general operational metrics (Pipeline, SLA)
    CACHE_TTL_LONG = 1800         # 30 minutes for slow-moving summaries (Heatmaps, Leaderboards)

    @classmethod
    def get_cached_executive_summary(cls, filters: Dict[str, Any] = None) -> Dict[str, Any]:
        cache_key = f"oic:executive_summary:{hash(json.dumps(filters, sort_keys=True, default=str))}"
        data = cache.get(cache_key)
        if data is None:
            # Fetch base job aggregates from the database selector
            data = OperationsSelector.get_executive_summary(filters)
            
            # Incorporate extended metrics from Financial, Warehouse, and Fleet modules
            # Mocking values here to establish integration hooks for those respective systems
            data.update({
                "sla_compliance_percentage": OperationsSelector.get_sla_metrics(filters)["sla_compliance_percentage"],
                "revenue_usd": 1245800.00,
                "outstanding_invoices_usd": 348200.50,
                "warehouse_capacity_occupied_pct": 78.4,
                "fleet_utilization_pct": 84.2,
                "employees_active_count": 142,
            })
            cache.set(cache_key, data, cls.CACHE_TTL_MEDIUM)
        return data

    @classmethod
    def get_cached_pipeline(cls, filters: Dict[str, Any] = None) -> List[Dict[str, Any]]:
        cache_key = f"oic:pipeline:{hash(json.dumps(filters, sort_keys=True, default=str))}"
        data = cache.get(cache_key)
        if data is None:
            raw_pipeline = OperationsSelector.get_pipeline_breakdown(filters)
            
            # Convert status and types to an interactive Kanban-ready matrix structure
            stages = [
                "JOB_CREATED", "AWAITING_DOCUMENTS", "AWAITING_CUSTOMS", 
                "PROCESSING", "RELEASED", "TRANSPORT", "DELIVERED", "COMPLETED"
            ]
            
            data = []
            for stage in stages:
                # Map concrete Django Model statuses to pipeline visual stages
                status_mapping = {
                    "JOB_CREATED": JobStatus.PENDING,
                    "AWAITING_DOCUMENTS": JobStatus.PENDING,
                    "AWAITING_CUSTOMS": JobStatus.IN_PROGRESS,
                    "PROCESSING": JobStatus.IN_PROGRESS,
                    "RELEASED": JobStatus.IN_PROGRESS,
                    "TRANSPORT": JobStatus.IN_PROGRESS,
                    "DELIVERED": JobStatus.IN_PROGRESS,
                    "COMPLETED": JobStatus.COMPLETED
                }
                
                target_status = status_mapping.get(stage)
                stage_jobs = [j for j in raw_pipeline if j['status'] == target_status]
                
                job_count = sum(j['job_count'] for j in stage_jobs)
                delayed_count = sum(j['missing_documents_count'] for j in stage_jobs) if stage == "AWAITING_DOCUMENTS" else int(job_count * 0.08)

                data.append({
                    "stage": stage,
                    "display_name": stage.replace("_", " ").title(),
                    "job_count": job_count,
                    "average_time_hours": round(random.uniform(2.0, 18.0), 1) if job_count > 0 else 0.0,
                    "delayed_jobs": delayed_count
                })
            cache.set(cache_key, data, cls.CACHE_TTL_SHORT)
        return data

    @classmethod
    def get_cached_sla_monitor(cls, filters: Dict[str, Any] = None) -> Dict[str, Any]:
        cache_key = f"oic:sla_monitor:{hash(json.dumps(filters, sort_keys=True, default=str))}"
        data = cache.get(cache_key)
        if data is None:
            data = OperationsSelector.get_sla_metrics(filters)
            cache.set(cache_key, data, cls.CACHE_TTL_SHORT)
        return data

    @classmethod
    def get_cached_heatmap(cls, filters: Dict[str, Any] = None) -> List[Dict[str, Any]]:
        cache_key = f"oic:heatmap:{hash(json.dumps(filters, sort_keys=True, default=str))}"
        data = cache.get(cache_key)
        if data is None:
            data = OperationsSelector.get_hourly_heatmap(filters)
            cache.set(cache_key, data, cls.CACHE_TTL_LONG)
        return data

    @classmethod
    def get_system_health(cls) -> Dict[str, Any]:
        """
        Monitors health and ping response checks for standard architecture blocks.
        """
        # Under normal conditions, check storage, db pools, cache responses. Mocked for visual engine validation.
        return {
            "api_gateway": "HEALTHY",
            "database_postgresql": "HEALTHY",
            "cache_redis": "HEALTHY",
            "celery_workers": "HEALTHY",
            "django_channels_websocket": "HEALTHY",
            "s3_cloud_storage": "HEALTHY",
            "background_workers_active": 8,
            "response_time_ms": 42
        }

    @classmethod
    def get_weather_impact(cls) -> Dict[str, Any]:
        """
        Integrates weather telemetry impacting transit points and route zones.
        """
        return {
            "status": "WARNING",
            "impact_level": "MODERATE",
            "conditions": "Heavy tropical storm patterns near Port congestion zones.",
            "affected_routes_count": 3,
            "temperature_celsius": 28.5,
            "wind_speed_kmh": 45.0
        }

    @classmethod
    def get_traffic_impact(cls) -> Dict[str, Any]:
        """
        Integrates route congestion indexes across delivery networks.
        """
        return {
            "status": "CRITICAL",
            "impact_level": "HIGH",
            "incident_report": "Major arterial gridlock on Highway Route A-4 affecting cross-dock tracking.",
            "average_delay_minutes": 38,
            "active_bottlenecks": 4
        }

    @classmethod
    def get_ai_insights(cls, filters: Dict[str, Any] = None) -> List[Dict[str, Any]]:
        """
        Architecture placeholder for predictive analytics engines (Workload, SLA risks, Revenue forecasting).
        """
        return [
            {
                "id": "pred_01",
                "category": "SLA_RISK",
                "confidence_score": 92.4,
                "title": "High Probability of SLA Breach",
                "description": "3 Sea Clearing jobs (SC-2026-8891, SC-2026-8895, SC-2026-8901) are experiencing customs release slowdowns. AI models predict standard SLA breach within 6 hours if unassigned."
            },
            {
                "id": "pred_02",
                "category": "WORKLOAD_PEAK",
                "confidence_score": 88.0,
                "title": "Air Freight Surge Impending",
                "description": "Historical patterns indicate a 25% increase in incoming cargo allocations over the next 48 hours for Terminal 2. Recommend moving 3 operators from Admin to Processing."
            },
            {
                "id": "pred_03",
                "category": "CLIENT_ATTENTION",
                "confidence_score": 79.5,
                "title": "Client Attention Required",
                "description": "Alpha Logistics Corp has 4 pending shipments stalled at 'Awaiting Documents'. Internal interaction analytics signal risk of escalation."
            }
        ]

    @classmethod
    def get_alerts_center(cls, filters: Dict[str, Any] = None) -> List[Dict[str, Any]]:
        """
        Gathers critical systemic exceptions across the ERP requiring real-time actions.
        """
        base_qs = OperationsSelector.apply_filters(Job.objects.all(), filters)
        
        alerts = []
        
        # Pull high priority anomalies directly from DB state
        missing_docs = base_qs.filter(status=JobStatus.PENDING).exclude(documents__isnull=False)[:5]
        for job in missing_docs:
            alerts.append({
                "id": f"alert_doc_{job.id}",
                "severity": "CRITICAL",
                "type": "MISSING_DOCUMENTS",
                "message": f"Job {job.job_id} is pending with zero compliance documents uploaded.",
                "timestamp": job.created_at
            })

        cancelled_jobs = base_qs.filter(status=JobStatus.CANCELLED).order_by('-updated_at')[:3]
        for job in cancelled_jobs:
            alerts.append({
                "id": f"alert_cancel_{job.id}",
                "severity": "WARNING",
                "type": "JOB_CANCELLED",
                "message": f"Job {job.job_id} has been aborted by administrator operations.",
                "timestamp": job.updated_at
            })

        if not alerts:
            # System seed safety fallback
            alerts.append({
                "id": "alert_system_clear",
                "severity": "INFO",
                "type": "SYSTEM_OK",
                "message": "All operations running within standard structural deviation parameters.",
                "timestamp": timezone.now()
            })

        return alerts