# jobs/urls.py
from django.urls import path
from rest_framework.routers import DefaultRouter

from jobs.api.views import (
    JobViewSet,
    ItemViewSet,
    UpdateLogViewSet,
    NoteViewSet,
    JobDocumentViewSet,
    JobMediaViewSet,
    DeliveryLocationViewSet,
)

router = DefaultRouter()
router.register(r"jobs", JobViewSet, basename="job")
app_name = "jobs_api"

def _nested(viewset, actions):
    return viewset.as_view(actions)


urlpatterns = [
    *router.urls,
    path(
        "jobs/<int:job_pk>/items/",
        _nested(ItemViewSet, {"get": "list", "post": "create"}),
    ),
    path("jobs/<int:job_pk>/items/bulk/", _nested(ItemViewSet, {"post": "bulk"})),
    path(
        "jobs/<int:job_pk>/items/<int:pk>/",
        _nested(
            ItemViewSet,
            {"get": "retrieve", "patch": "partial_update", "delete": "destroy"},
        ),
    ),
    path(
        "jobs/<int:job_pk>/update-logs/",
        _nested(UpdateLogViewSet, {"get": "list", "post": "create"}),
    ),
    path(
        "jobs/<int:job_pk>/update-logs/<int:pk>/",
        _nested(
            UpdateLogViewSet,
            {"get": "retrieve", "patch": "partial_update", "delete": "destroy"},
        ),
    ),
    path(
        "jobs/<int:job_pk>/notes/",
        _nested(NoteViewSet, {"get": "list", "post": "create"}),
    ),
    path(
        "jobs/<int:job_pk>/notes/<int:pk>/", _nested(NoteViewSet, {"delete": "destroy"})
    ),
    path(
        "jobs/<int:job_pk>/documents/",
        _nested(JobDocumentViewSet, {"get": "list", "post": "create"}),
    ),
    path(
        "jobs/<int:job_pk>/documents/<int:pk>/",
        _nested(JobDocumentViewSet, {"delete": "destroy"}),
    ),
    path(
        "jobs/<int:job_pk>/media/",
        _nested(JobMediaViewSet, {"get": "list", "post": "create"}),
    ),
    path(
        "jobs/<int:job_pk>/media/<int:pk>/",
        _nested(JobMediaViewSet, {"patch": "partial_update", "delete": "destroy"}),
    ),
    path(
        "jobs/<int:job_pk>/delivery-locations/",
        _nested(DeliveryLocationViewSet, {"get": "list", "post": "create"}),
    ),
    path(
        "jobs/<int:job_pk>/delivery-locations/<int:pk>/",
        _nested(
            DeliveryLocationViewSet,
            {"get": "retrieve", "patch": "partial_update", "delete": "destroy"},
        ),
    ),
]
