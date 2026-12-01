import type { RouteObject } from "react-router-dom";
import { PERMISSIONS } from "@/constants/permissions";
import ReportsSummaryPage from "@/modules/Reports/pages/ReportsSummaryPage";
import ReportsListPage from "@/modules/Reports/pages/ReportsListPage";
import ReportsCreatePage from "@/modules/Reports/pages/ReportsCreatePage";
import ReportsDetailPage from "@/modules/Reports/pages/ReportsDetailPage";
import ReportsDashboardPage from "@/modules/Reports/pages/ReportsDashboardPage";
import ReportsBuilderPage from "@/modules/Reports/pages/ReportsBuilderPage";
import ReportsTemplatesPage from "@/modules/Reports/pages/ReportsTemplatesPage";
import ReportsScheduledPage from "@/modules/Reports/pages/ReportsScheduledPage";
import { protectedPage } from "./protectedPage";

export const reportRoutes: RouteObject[] = [
  {
    path: "reports/dashboard",
    element: protectedPage(PERMISSIONS.REPORT_DASHBOARD_VIEW, <ReportsDashboardPage />),
    handle: {
      breadcrumb: "Reports Dashboard",
    },
  },
  {
    path: "reports/summary",
    element: protectedPage(PERMISSIONS.REPORTS_VIEW, <ReportsSummaryPage />),
    handle: { breadcrumb: "Reports Summary" },
  },
  {
    path: "reports/builder",
    element: protectedPage(PERMISSIONS.REPORTS_CREATE, <ReportsBuilderPage />),
    handle: {
      breadcrumb: "Report Builder",
    },
  },
  {
    path: "reports/templates",
    element: protectedPage(PERMISSIONS.REPORT_TEMPLATE_VIEW, <ReportsTemplatesPage />),
    handle: {
      breadcrumb: "Report Templates",
    },
  },
  {
    path: "reports/scheduled",
    element: protectedPage(PERMISSIONS.REPORT_SCHEDULE_VIEW, <ReportsScheduledPage />),
    handle: {
      breadcrumb: "Scheduled Reports",
    },
  },
  {
    path: "reports/:reportId",
    element: protectedPage(PERMISSIONS.REPORTS_VIEW, <ReportsDetailPage />),
    handle: { breadcrumb: "Report Details" },
  },
  {
    path: "reports",
    element: protectedPage(PERMISSIONS.REPORTS_VIEW, <ReportsListPage />),
    handle: {
      breadcrumb: "Reports",
    },
  },
  {
    path: "reports/new",
    element: protectedPage(PERMISSIONS.REPORTS_CREATE, <ReportsCreatePage />),
    handle: {
      breadcrumb: "Create Report",
    },
  },
];
