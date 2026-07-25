from types import SimpleNamespace
from django.test import TestCase

from core.dashboard.services import DashboardAggregatorService


class DashboardAggregatorServiceTests(TestCase):
    def test_build_dashboard_data_returns_expected_contract(self):
        user = SimpleNamespace(
            role="ADMIN",
            get_all_permissions=lambda: [],
        )

        payload = DashboardAggregatorService.build_dashboard_data(
            user=user,
            filters={
                "start_date": None,
                "end_date": None,
                "department": None,
                "job_type": None,
                "location": None,
                "q": None,
            },
        )

        self.assertIn("meta", payload)
        self.assertIn("summary", payload)
        self.assertIn("charts", payload)
        self.assertIn("tables", payload)
        self.assertIn("alerts", payload)
        self.assertIn("activities", payload)

        self.assertEqual(
            set(payload["summary"].keys()),
            {
                "active_jobs",
                "revenue_mtd",
                "completion_rate",
                "uninvoiced_jobs",
                "open_tickets",
            },
        )

        self.assertIn("revenue_trend", payload["charts"])
        self.assertIn("department_workload", payload["charts"])
        self.assertIn("job_by_status", payload["charts"])
