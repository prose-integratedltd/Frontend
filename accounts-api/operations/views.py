from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status
from django.utils.dateparse import parse_datetime


from operations.services.operations_service import OperationsService
from operations.selectors.operations import OperationsSelector
from operations.serializers.operations import (
    ExecutiveSummarySerializer,
    PipelineStageSerializer,
    SLAMetricsSerializer,
    HeatmapElementSerializer,
    DepartmentPerformanceSerializer,
    DeliveryLocationMapSerializer,
    OICJobTableSerializer,
    SystemHealthSerializer,
    EnvironmentalMetricsSerializer,
    AIInsightCardSerializer,
    OICAlertSerializer
)


class OICBaseView(APIView):
    """
    Abstract base class for OIC endpoints providing uniform extraction 
    of global dashboard cross-module filter payloads.
    """
    permission_classes = [IsAuthenticated]

    def get_global_filters(self, request) -> dict:
        filters = {}
        
        date_from_raw = request.query_params.get("date_from")
        date_to_raw = request.query_params.get("date_to")
        if date_from_raw:
            filters["date_from"] = parse_datetime(date_from_raw)
        if date_to_raw:
            filters["date_to"] = parse_datetime(date_to_raw)

        dept_id = request.query_params.get("department_id")
        if dept_id:
            filters["department_id"] = int(dept_id)

        client_id = request.query_params.get("client_id")
        if client_id:
            filters["client_id"] = int(client_id)

        job_type = request.query_params.getlist("job_type")
        if job_type:
            filters["job_type"] = job_type if len(job_type) > 1 else job_type[0]

        assigned_to_id = request.query_params.get("assigned_to_id")
        if assigned_to_id:
            filters["assigned_to_id"] = int(assigned_to_id)

        status_param = request.query_params.getlist("status")
        if status_param:
            filters["status"] = status_param if len(status_param) > 1 else status_param[0]

        return filters


class OICSummaryAPIView(OICBaseView):
    def get(self, request):
        filters = self.get_global_filters(request)
        data = OperationsService.get_cached_executive_summary(filters)
        serializer = ExecutiveSummarySerializer(data)
        return Response(serializer.data, status=status.HTTP_200_OK)


class OICPipelineAPIView(OICBaseView):
    def get(self, request):
        filters = self.get_global_filters(request)
        data = OperationsService.get_cached_pipeline(filters)
        serializer = PipelineStageSerializer(data, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


class OICSlaAPIView(OICBaseView):
    def get(self, request):
        filters = self.get_global_filters(request)
        data = OperationsService.get_cached_sla_monitor(filters)
        serializer = SLAMetricsSerializer(data)
        return Response(serializer.data, status=status.HTTP_200_OK)


class OICHeatmapAPIView(OICBaseView):
    def get(self, request):
        filters = self.get_global_filters(request)
        data = OperationsService.get_cached_heatmap(filters)
        serializer = HeatmapElementSerializer(data, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


class OICDepartmentsAPIView(OICBaseView):
    def get(self, request):
        filters = self.get_global_filters(request)
        data = OperationsSelector.get_department_performance(filters)
        serializer = DepartmentPerformanceSerializer(data, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


class OICMapAPIView(OICBaseView):
    def get(self, request):
        filters = self.get_global_filters(request)
        data = OperationsSelector.get_live_map_vectors(filters)
        serializer = DeliveryLocationMapSerializer(data, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


class OICRecentJobsAPIView(OICBaseView):
    def get(self, request):
        filters = self.get_global_filters(request)
        limit = int(request.query_params.get("limit", 15))
        data = OperationsSelector.get_recent_jobs_list(filters, limit=limit)
        serializer = OICJobTableSerializer(data, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


class OICSystemHealthAPIView(OICBaseView):
    def get(self, request):
        data = OperationsService.get_system_health()
        serializer = SystemHealthSerializer(data)
        return Response(serializer.data, status=status.HTTP_200_OK)


class OICWeatherAPIView(OICBaseView):
    def get(self, request):
        data = OperationsService.get_weather_impact()
        serializer = EnvironmentalMetricsSerializer(data)
        return Response(serializer.data, status=status.HTTP_200_OK)


class OICTrafficAPIView(OICBaseView):
    def get(self, request):
        data = OperationsService.get_traffic_impact()
        serializer = EnvironmentalMetricsSerializer(data)
        return Response(serializer.data, status=status.HTTP_200_OK)


class OICAIPredictionsAPIView(OICBaseView):
    def get(self, request):
        filters = self.get_global_filters(request)
        data = OperationsService.get_ai_insights(filters)
        serializer = AIInsightCardSerializer(data, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


class OICAlertsAPIView(OICBaseView):
    def get(self, request):
        filters = self.get_global_filters(request)
        data = OperationsService.get_alerts_center(filters)
        serializer = OICAlertSerializer(data, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)