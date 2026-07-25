# core/views.py
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, permissions
from .serializers import DashboardFilterSerializer
from .services import DashboardAggregatorService

class OperationsDashboardAPIView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, *args, **kwargs):
        serializer = DashboardFilterSerializer(data=request.query_params)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        payload = DashboardAggregatorService.build_dashboard_data(
            user=request.user,
            filters=serializer.validated_data
        )

        return Response(payload, status=status.HTTP_200_OK)