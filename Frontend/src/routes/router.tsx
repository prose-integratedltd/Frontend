// router.tsx

import { createBrowserRouter } from "react-router-dom";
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
import { DashboardPage } from "@/features/dashboard/pages/DashboardPage";
import InvoiceListPage from "@/modules/Invoices/pages/InvoiceListPage";
import CreateInvoicePage from "@/modules/Invoices/pages/InvoiceCreatePage";
import InvoiceSummaryPage from "@/modules/Invoices/pages/InvoiceSummaryPage";
import InvoiceDetailPage from "@/modules/Invoices/pages/InvoiceDetailPage";
import InvoiceEditPage from "@/modules/Invoices/pages/InvoiceEditPage";
import ClientListPage from "@/modules/Clients/pages/ClientListPage";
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
            element: <DashboardPage />,
          },
          { path: "notifications", element: <NotificationsPage /> },
          {
            path: "account",
            element: <Account />,
            handle: { breadcrumb: "Account" },
          },
          {
            path: "settings",
            element: <Settings />,
            handle: { breadcrumb: "Settings" },
          },

          {
            path: "reports/dashboard",
            element: <ReportsDashboardPage />,
            handle: {
              breadcrumb: "Reports Dashboard",
            },
          },
          {
            path: "reports/summary",
            element: <ReportsSummaryPage />,
            handle: {
              breadcrumb: "Reports Summary",
            },
          },
          {
            path: "reports/builder",
            element: <ReportsBuilderPage />,
            handle: {
              breadcrumb: "Report Builder",
            },
          },
          {
            path: "reports/templates",
            element: <ReportsTemplatesPage />,
            handle: {
              breadcrumb: "Report Templates",
            },
          },
          {
            path: "reports/scheduled",
            element: <ReportsScheduledPage />,
            handle: {
              breadcrumb: "Scheduled Reports",
            },
          },
          {
            path: "reports",
            element: <ReportsListPage />,
            handle: {
              breadcrumb: "Reports",
            },
          },
          {
            path: "reports/new",
            element: <ReportsCreatePage />,
            handle: {
              breadcrumb: "Create Report",
            },
          },

          {
            path: "jobs",

            element: <JobListPage />,

            handle: {
              breadcrumb: "Jobs",
            },
          },

          {
            path: "jobs/summary",

            element: <JobSummaryPage />,

            handle: {
              breadcrumb: "Jobs",
            },
          },

          {
            path: "jobs/:jobId",

            element: <JobDetailsPage />,

            handle: {
              breadcrumb: (match: any) => `Job ${match.params.jobId}`,
            },
          },

          {
            path: "jobs/new/:jobType",
            element: <CreateJobPage />,
            handle: {
              breadcrumb: "New Job",
            },
          },

          {
            path: "invoices",
            element: <InvoiceListPage />,
            handle: {
              breadcrumb: "Invoices",
            },
          },

          {
            path: "invoices/new",
            element: <CreateInvoicePage />,
            handle: {
              breadcrumb: "Create Invoice",
            },
          },
          {
            path: "invoices/summary",
            element: <InvoiceSummaryPage />,
            handle: {
              breadcrumb: "Invoice Summary",
            },
          },
          {
            path: "invoices/:invoiceNumber",
            element: <InvoiceDetailPage />,
            handle: {
              breadcrumb: (match: any) => `Invoice ${match.params.invoiceNumber}`,
            },
          },
          {
            path: "invoices/:invoiceNumber/edit",
            element: <InvoiceEditPage />,
            handle: {
              breadcrumb: "Edit Invoice",
            },
          },

          {
            path: "clients",
            element: <ClientListPage />,
            handle: {
              breadcrumb: "Clients",
            },
          },

          {
            path: "clients/:clientId",
            element: <ClientDetailPage />,
            handle: {
              breadcrumb: (match: any) => `Client ${match.params.clientId}`,
            },
          },

          {
            path: "assets",
            element: <AssetListPage />,
            handle: {
              breadcrumb: "Assets",
            },
          },
          {
            path: "assets/new",
            element: <AssetCreatePage />,
            handle: {
              breadcrumb: "Create Asset",
            },
          },
          {
            path: "assets/:assetId",
            element: <AssetDetailPage />,
            handle: {
              breadcrumb: (match: any) => `Asset ${match.params.assetId}`,
            },
          },
          {
            path: "assets/:assetId/edit",
            element: <AssetEditPage />,
            handle: {
              breadcrumb: "Edit Asset",
            },
          },
          {
            path: "assets/summary/",
            element: <AssetSummaryPage />,
            handle: {
              breadcrumb: "Asset Summary & KPI",
            },
          },

          {
            path: "tasks",
            element: <TaskListPage />,
            handle: {
              breadcrumb: "Tasks",
            },
          },
          {
            path: "tasks/summary",
            element: <TaskSummaryPage />,
            handle: {
              breadcrumb: "Task Summary",
            },
          },
          {
            path: "tasks/new",
            element: <TaskCreatePage />,
            handle: {
              breadcrumb: "Create Task",
            },
          },
          {
            path: "tasks/:taskId",
            element: <TaskDetailPage />,
            handle: {
              breadcrumb: (match: any) => `Task ${match.params.taskId}`,
            },
          },
          {
            path: "tasks/:taskId/edit",
            element: <TaskEditPage />,
            handle: {
              breadcrumb: "Edit Task",
            },
          },

          {
            path: "tickets",
            element: <TicketListPage />,
            handle: {
              breadcrumb: "Tickets",
            },
          },
          {
            path: "tickets/new",
            element: <TicketCreatePage />,
            handle: {
              breadcrumb: "Create Ticket",
            },
          },
          {
            path: "tickets/:ticketId",
            element: <TicketDetailPage />,
            handle: {
              breadcrumb: (match: any) => `Ticket ${match.params.ticketId}`,
            },
          },
          {
            path: "tickets/:ticketId/edit",
            element: <TicketEditPage />,
            handle: {
              breadcrumb: "Edit Ticket",
            },
          },
          {
            path: "tickets/summary",
            element: <TicketSummaryPage />,
            handle: {
              breadcrumb: "Ticket Summary",
            },
          },

          {
            path: "rfqs",
            element: <RFQListPage />,
            handle: {
              breadcrumb: "RFQs",
            },
          },
          {
            path: "rfqs/new",
            element: <RFQCreatePage />,
            handle: {
              breadcrumb: "Create RFQ",
            },
          },
          {
            path: "rfqs/:rfqId",
            element: <RFQDetailPage />,
            handle: {
              breadcrumb: (match: any) => `RFQ ${match.params.rfqId}`,
            },
          },
          {
            path: "rfqs/:rfqId/edit",
            element: <RFQEditPage />,
            handle: {
              breadcrumb: "Edit RFQ",
            },
          },
          {
            path: "rfqs/summary",
            element: <RFQSummaryPage />,
            handle: {
              breadcrumb: "RFQ Summary",
            },
          },

          {
            path: "warehouse",
            element: <WarehouseListPage />,
            handle: {
              breadcrumb: "Warehouse",
            },
          },
          {
            path: "warehouse/new",
            element: <WarehouseCreatePage />,
            handle: {
              breadcrumb: "Create Warehouse",
            },
          },
          {
            path: "warehouse/:warehouseId",
            element: <WarehouseDetailPage />,
            handle: {
              breadcrumb: (match: any) =>
                `Warehouse ${match.params.warehouseId}`,
            },
          },
          {
            path: "warehouse/:warehouseId/edit",
            element: <WarehouseEditPage />,
            handle: {
              breadcrumb: "Edit Warehouse",
            },
          },

          //   {
          //     path: "jobs/:jobId/invoice",

          //     element: <InvoicePage />,

          //     handle: {
          //       breadcrumb: "Invoice",
          //     },
          //   },
        ],
      },
    ],
  },
]);
