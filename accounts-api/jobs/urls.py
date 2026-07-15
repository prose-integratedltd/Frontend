from django.urls import path, include
from rest_framework.routers import DefaultRouter
from jobs.api.views import JobViewSet

router = DefaultRouter()
router.register(r'jobs', JobViewSet, basename='job')

app_name = 'jobs_api'

urlpatterns = [
    path('', include(router.urls)),
]