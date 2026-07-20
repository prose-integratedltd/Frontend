from django.urls import path
from .views import (
    OICSummaryAPIView,
    OICPipelineAPIView,
    OICSlaAPIView,
    OICHeatmapAPIView,
    OICDepartmentsAPIView,
    OICMapAPIView,
    OICRecentJobsAPIView,
    OICSystemHealthAPIView,
    OICWeatherAPIView,
    OICTrafficAPIView,
    OICAIPredictionsAPIView,
    OICAlertsAPIView,
)

app_name = "operations_center"

urlpatterns = [
    path("summary/", OICSummaryAPIView.as_view(), name="summary"),
    path("pipeline/", OICPipelineAPIView.as_view(), name="pipeline"),
    path("sla/", OICSlaAPIView.as_view(), name="sla"),
    path("heatmap/", OICHeatmapAPIView.as_view(), name="heatmap"),
    path("departments/", OICDepartmentsAPIView.as_view(), name="departments"),
    path("map/", OICMapAPIView.as_view(), name="map"),
    path("jobs/recent/", OICRecentJobsAPIView.as_view(), name="jobs_recent"),
    path("system-health/", OICSystemHealthAPIView.as_view(), name="system_health"),
    path("weather/", OICWeatherAPIView.as_view(), name="weather"),
    path("traffic/", OICTrafficAPIView.as_view(), name="traffic"),
    path("predictions/", OICAIPredictionsAPIView.as_view(), name="predictions"),
    path("alerts/", OICAlertsAPIView.as_view(), name="alerts"),
]