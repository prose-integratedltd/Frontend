from django.test import TestCase
from rest_framework.test import APIClient

from accounts.models import User
from clients.models import Client
from jobs.models import Job, UpdateLog


class UpdateLogAPITests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            email="tester@example.com",
            password="secret123",
        )
        self.client = Client.objects.create(
            client_name="Acme Logistics",
            client_email="acme@example.com",
            created_by=self.user,
        )
        self.job = Job.objects.create(
            job_id="PILSEA20260001",
            job_type="sea",
            client=self.client,
            created_by=self.user,
        )
        self.update_log = UpdateLog.objects.create(
            job=self.job,
            title="Customs clearance",
            description="Follow up with customs",
            created_by=self.user,
        )

    def test_can_toggle_update_log_completion(self):
        api_client = APIClient()
        api_client.force_authenticate(user=self.user)
        response = api_client.patch(
            f"/api/v1/jobs/{self.job.pk}/update-logs/{self.update_log.pk}/",
            {"is_completed": True},
            format="json",
        )

        self.assertEqual(response.status_code, 200)
        self.update_log.refresh_from_db()
        self.assertTrue(self.update_log.is_completed)
