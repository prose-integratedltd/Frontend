// router.tsx

import { createBrowserRouter, Navigate } from "react-router-dom";
import AppLayout from "@/layouts/AppLayout";
import JobListPage from "@/modules/Jobs/pages/JobListPage";
import JobDetailsPage from "@/modules/Jobs/pages/detail/JobDetailPage";
import AuthLayout from "@/layouts/AuthLayout";
import Login from "@/pages/auth/Login";
import GuestRoute from "./GuestRoute";
import ProtectedRoute from "./ProtectedRoutes";
import ForgotPasswordPage from "@/pages/auth/ForgotPasswordPage";
import ResetPasswordPage from "@/pages/auth/ResetPasswordPage";
import CreateJobPage from "@/modules/Jobs/pages/CreateJobPage";
import InvoiceListPage from "@/modules/Invoices/pages/InvoiceListPage";
import CreateInvoicePage from "@/modules/Invoices/pages/InvoiceCreatePage";
import InvoiceSummaryPage from "@/modules/Invoices/pages/InvoiceSummaryPage";
import InvoiceDetailPage from "@/modules/Invoices/pages/InvoiceDetailPage";
import InvoiceEditPage from "@/modules/Invoices/pages/InvoiceEditPage";
import InvoiceApprovalsPage from "@/modules/Invoices/pages/InvoiceApprovalsPage";
import ClientListPage from "@/modules/Clients/pages/ClientListPage";
import ClientSummaryPage from "@/modules/Clients/pages/ClientSummaryPage";
import ClientDetailPage from "@/modules/Clients/pages/ClientDetailPage";
import AssetListPage from "@/modules/Assets/pages/AssetListPage";
import AssetDetailPage from "@/modules/Assets/pages/AssetDetailPage";
import AssetCreatePage from "@/modules/Assets/pages/AssetCreatePage";
import AssetEditPage from "@/modules/Assets/pages/AssetEditPage";
import TaskListPage from "@/modules/Tasks/pages/TaskListPage";
import TaskSummaryPage from "@/modules/Tasks/pages/TaskSummaryPage";
import TaskDetailPage from "@/modules/Tasks/pages/TaskDetailPage";
import TaskCreatePage from "@/modules/Tasks/pages/TaskCreatePage";
import TaskEditPage from "@/modules/Tasks/pages/TaskEditPage";
import TicketListPage from "@/modules/Tickets/pages/TicketListPage";
import TicketDetailPage from "@/modules/Tickets/pages/TicketDetailPage";
import TicketCreatePage from "@/modules/Tickets/pages/TicketCreatePage";
import TicketEditPage from "@/modules/Tickets/pages/TicketEditPage";
import RFQListPage from "@/modules/RFQs/pages/RFQListPage";
import RFQDetailPage from "@/modules/RFQs/pages/RFQDetailPage";
import RFQCreatePage from "@/modules/RFQs/pages/RFQCreatePage";
import RFQEditPage from "@/modules/RFQs/pages/RFQEditPage";
import RFQSummaryPage from "@/modules/RFQs/pages/RFQSummaryPage";
import WarehouseListPage from "@/modules/Warehouse/pages/WarehouseListPage";
import WarehouseDetailPage from "@/modules/Warehouse/pages/WarehouseDetailPage";
import WarehouseCreatePage from "@/modules/Warehouse/pages/WarehouseCreatePage";
import WarehouseEditPage from "@/modules/Warehouse/pages/WarehouseEditPage";
import { JobSummaryPage } from "@/modules/Jobs/pages/JobSummaryPage";
import AssetSummaryPage from "@/modules/Assets/pages/AssetSummaryPage";
import NotificationsPage from "@/pages/NotificationsPage";
import TicketSummaryPage from "@/modules/Tickets/pages/TicketSummaryPage";
import ReportsSummaryPage from "@/modules/Reports/pages/ReportsSummaryPage";
import ReportsListPage from "@/modules/Reports/pages/ReportsListPage";
import ReportsCreatePage from "@/modules/Reports/pages/ReportsCreatePage";
import ReportsDashboardPage from "@/modules/Reports/pages/ReportsDashboardPage";
import ReportsBuilderPage from "@/modules/Reports/pages/ReportsBuilderPage";
import ReportsTemplatesPage from "@/modules/Reports/pages/ReportsTemplatesPage";
import ReportsScheduledPage from "@/modules/Reports/pages/ReportsScheduledPage";
import Settings from "@/pages/Settings";
import Account from "@/pages/Account";
import StaffListPage from "@/modules/HR/pages/StaffListPage";
import StaffSummaryPage from "@/modules/HR/pages/StaffSummaryPage";
import LeaveSchedulePage from "@/modules/HR/pages/LeaveSchedulePage";
import LeaveApprovalsPage from "@/modules/HR/pages/LeaveApprovalsPage";
import BirthdayPage from "@/modules/HR/pages/BirthdayPage";
import PermissionProtectedRoute from "@/components/auth/ProtectedRoute";
import { PERMISSIONS } from "@/constants/permissions";
import type { PermissionCode } from "@/constants/permissions";
import type { ReactNode } from "react";
import HomePage from "./HomePage";

const protectedPage = (permission: PermissionCode, page: ReactNode) => (
  <PermissionProtectedRoute permission={permission}>
    {page}
  </PermissionProtectedRoute>
);

export const router = createBrowserRouter([
  {
    element: <GuestRoute />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          { path: "/login", element: <Login /> },
          { path: "/forgot-password", element: <ForgotPasswordPage /> },
          {
            path: "/reset-password/:uid/:token",
            element: <ResetPasswordPage />,
          },
        ],
      },
    ],
  },

  {
    element: <ProtectedRoute />,
    children: [
      {
        path: "/",
        element: <AppLayout />,
        handle: {
          breadcrumb: "Home",
        },

        children: [
          {
            index: true,
            element: <HomePage />,
          },
          {
            path: "notifications",
            element: <NotificationsPage />,
          },
          {
            path: "account",
            element: <Account />,
            handle: { breadcrumb: "Account" },
          },
          {
            path: "staff",
            element: protectedPage(PERMISSIONS.STAFF_VIEW, <StaffListPage />),
            handle: { breadcrumb: "Staff" },
          },
          {
            path: "staff/summary",
            element: protectedPage(PERMISSIONS.STAFF_VIEW, <StaffSummaryPage />),
            handle: { breadcrumb: "Staff Summary" },
          },
          {
            path: "staff/:staffId/performance",
            element: protectedPage(PERMISSIONS.STAFF_VIEW, <Account />),
            handle: { breadcrumb: "Staff Performance" },
          },
          {
            path: "hr/leave-schedule",
            element: protectedPage(PERMISSIONS.STAFF_VIEW, <LeaveSchedulePage />),
            handle: { breadcrumb: "Leave Schedule" },
          },
          {
            path: "hr/leave-approvals",
            element: protectedPage(PERMISSIONS.STAFF_VIEW, <LeaveApprovalsPage />),
            handle: { breadcrumb: "Leave Approvals" },
          },
          {
            path: "hr/birthdays",
            element: protectedPage(PERMISSIONS.STAFF_VIEW, <BirthdayPage />),
            handle: { breadcrumb: "Birthdays" },
          },
          {
            path: "settings",
            element: <Settings />,
            handle: { breadcrumb: "Settings" },
          },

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
            handle: {
              breadcrumb: "Reports Summary",
            },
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

          {
            path: "jobs",
            element: protectedPage(PERMISSIONS.JOBS_VIEW, <JobListPage />),

            handle: {
              breadcrumb: "Jobs",
            },
          },

          {
            path: "jobs/summary",

            element: protectedPage(PERMISSIONS.JOBS_VIEW, <JobSummaryPage />),

            handle: {
              breadcrumb: "Jobs",
            },
          },

          {
            path: "jobs/:jobId",

            element: protectedPage(PERMISSIONS.JOBS_VIEW, <JobDetailsPage />),

            handle: {
              breadcrumb: (match: any) => `Job ${match.params.jobId}`,
            },
          },

          {
            path: "jobs/new/:jobType",
            element: protectedPage(PERMISSIONS.JOBS_CREATE, <CreateJobPage />),
            handle: {
              breadcrumb: "New Job",
            },
          },

          {
            path: "invoices",
            element: protectedPage(PERMISSIONS.INVOICES_VIEW, <InvoiceListPage />),
            handle: {
              breadcrumb: "Invoices",
            },
          },

          {
            path: "invoices/new",
            element: protectedPage(PERMISSIONS.INVOICES_CREATE, <CreateInvoicePage />),
            handle: {
              breadcrumb: "Create Invoice",
            },
          },
          {
            path: "invoices/summary",
            element: protectedPage(PERMISSIONS.INVOICES_VIEW, <InvoiceSummaryPage />),
            handle: {
              breadcrumb: "Invoice Summary",
            },
          },
          {
            path: "invoices/approvals",
            element: protectedPage(PERMISSIONS.INVOICES_VIEW, <InvoiceApprovalsPage />),
            handle: {
              breadcrumb: "Invoice Approvals",
            },
          },
          {
            path: "invoices/:invoiceNumber",
            element: protectedPage(PERMISSIONS.INVOICES_VIEW, <InvoiceDetailPage />),
            handle: {
              breadcrumb: (match: any) => `Invoice ${match.params.invoiceNumber}`,
            },
          },
          {
            path: "invoices/:invoiceNumber/edit",
            element: protectedPage(PERMISSIONS.INVOICES_EDIT, <InvoiceEditPage />),
            handle: {
              breadcrumb: "Edit Invoice",
            },
          },

          {
            path: "clients",
            element: protectedPage(PERMISSIONS.CLIENTS_VIEW, <ClientListPage />),
            handle: {
              breadcrumb: "Clients",
            },
          },

          {
            path: "clients/summary",
            element: protectedPage(PERMISSIONS.CLIENTS_VIEW, <ClientSummaryPage />),
            handle: {
              breadcrumb: "Client Summary",
            },
          },
          {
            path: "clients/new",
            element: protectedPage(
              PERMISSIONS.CLIENTS_CREATE,
              <Navigate to="/clients" replace />,
            ),
            handle: {
              breadcrumb: "Create Client",
            },
          },
          {
            path: "clients/:clientId",
            element: protectedPage(PERMISSIONS.CLIENTS_VIEW, <ClientDetailPage />),
            handle: {
              breadcrumb: (match: any) => `Client ${match.params.clientId}`,
            },
          },

          {
            path: "assets",
            element: protectedPage(PERMISSIONS.ASSETS_VIEW, <AssetListPage />),
            handle: {
              breadcrumb: "Assets",
            },
          },
          {
            path: "assets/new",
            element: protectedPage(PERMISSIONS.ASSETS_CREATE, <AssetCreatePage />),
            handle: {
              breadcrumb: "Create Asset",
            },
          },
          {
            path: "assets/:assetId",
            element: protectedPage(PERMISSIONS.ASSETS_VIEW, <AssetDetailPage />),
            handle: {
              breadcrumb: (match: any) => `Asset ${match.params.assetId}`,
            },
          },
          {
            path: "assets/:assetId/edit",
            element: protectedPage(PERMISSIONS.ASSETS_EDIT, <AssetEditPage />),
            handle: {
              breadcrumb: "Edit Asset",
            },
          },
          {
            path: "assets/summary/",
            element: protectedPage(PERMISSIONS.ASSETS_VIEW, <AssetSummaryPage />),
            handle: {
              breadcrumb: "Asset Summary & KPI",
            },
          },

          {
            path: "tasks",
            element: protectedPage(PERMISSIONS.TASKS_VIEW, <TaskListPage />),
            handle: {
              breadcrumb: "Tasks",
            },
          },
          {
            path: "tasks/summary",
            element: protectedPage(PERMISSIONS.TASKS_VIEW, <TaskSummaryPage />),
            handle: {
              breadcrumb: "Task Summary",
            },
          },
          {
            path: "tasks/new",
            element: protectedPage(PERMISSIONS.TASKS_CREATE, <TaskCreatePage />),
            handle: {
              breadcrumb: "Create Task",
            },
          },
          {
            path: "tasks/:taskId",
            element: protectedPage(PERMISSIONS.TASKS_VIEW, <TaskDetailPage />),
            handle: {
              breadcrumb: (match: any) => `Task ${match.params.taskId}`,
            },
          },
          {
            path: "tasks/:taskId/edit",
            element: protectedPage(PERMISSIONS.TASKS_EDIT, <TaskEditPage />),
            handle: {
              breadcrumb: "Edit Task",
            },
          },

          {
            path: "tickets",
            element: protectedPage(PERMISSIONS.TICKETS_VIEW, <TicketListPage />),
            handle: {
              breadcrumb: "Tickets",
            },
          },
          {
            path: "tickets/new",
            element: protectedPage(PERMISSIONS.TICKETS_CREATE, <TicketCreatePage />),
            handle: {
              breadcrumb: "Create Ticket",
            },
          },
          {
            path: "tickets/:ticketId",
            element: protectedPage(PERMISSIONS.TICKETS_VIEW, <TicketDetailPage />),
            handle: {
              breadcrumb: (match: any) => `Ticket ${match.params.ticketId}`,
            },
          },
          {
            path: "tickets/:ticketId/edit",
            element: protectedPage(PERMISSIONS.TICKETS_EDIT, <TicketEditPage />),
            handle: {
              breadcrumb: "Edit Ticket",
            },
          },
          {
            path: "tickets/summary",
            element: protectedPage(PERMISSIONS.TICKETS_VIEW, <TicketSummaryPage />),
            handle: {
              breadcrumb: "Ticket Summary",
            },
          },

          {
            path: "rfqs",
            element: protectedPage(PERMISSIONS.RFQS_VIEW, <RFQListPage />),
            handle: {
              breadcrumb: "RFQs",
            },
          },
          {
            path: "rfqs/new",
            element: protectedPage(PERMISSIONS.RFQS_CREATE, <RFQCreatePage />),
            handle: {
              breadcrumb: "Create RFQ",
            },
          },
          {
            path: "rfqs/:rfqId",
            element: protectedPage(PERMISSIONS.RFQS_VIEW, <RFQDetailPage />),
            handle: {
              breadcrumb: (match: any) => `RFQ ${match.params.rfqId}`,
            },
          },
          {
            path: "rfqs/:rfqId/edit",
            element: protectedPage(PERMISSIONS.RFQS_EDIT, <RFQEditPage />),
            handle: {
              breadcrumb: "Edit RFQ",
            },
          },
          {
            path: "rfqs/summary",
            element: protectedPage(PERMISSIONS.RFQS_VIEW, <RFQSummaryPage />),
            handle: {
              breadcrumb: "RFQ Summary",
            },
          },

          {
            path: "warehouse",
            element: protectedPage(PERMISSIONS.WAREHOUSE_VIEW, <WarehouseListPage />),
            handle: {
              breadcrumb: "Warehouse",
            },
          },
          {
            path: "warehouse/new",
            element: protectedPage(PERMISSIONS.WAREHOUSE_CREATE, <WarehouseCreatePage />),
            handle: {
              breadcrumb: "Create Warehouse",
            },
          },
          {
            path: "warehouse/:warehouseId",
            element: protectedPage(PERMISSIONS.WAREHOUSE_VIEW, <WarehouseDetailPage />),
            handle: {
              breadcrumb: (match: any) =>
                `Warehouse ${match.params.warehouseId}`,
            },
          },
          {
            path: "warehouse/:warehouseId/edit",
            element: protectedPage(PERMISSIONS.WAREHOUSE_EDIT, <WarehouseEditPage />),
            handle: {
              breadcrumb: "Edit Warehouse",
            },
          },
        ],
      },
    ],
  },
]);
