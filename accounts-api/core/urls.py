# core/urls.py
from django.urls import path

from core.dashboard.views import OperationsDashboardAPIView

urlpatterns = [
    path(
        "dashboard/operations/",
        OperationsDashboardAPIView.as_view(),
        name="operations-dashboard",
    ),
]
