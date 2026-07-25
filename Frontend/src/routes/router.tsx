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
import CreateInvoicePage from "@/modules/Invoices/pages/CreateInvoicePage";
import InvoiceDetailPage from "@/modules/Invoices/pages/InvoiceDetailPage";
import ClientListPage from "@/modules/Clients/pages/ClientListPage";
import ClientDetailPage from "@/modules/Clients/pages/ClientDetailPage";

export const router = createBrowserRouter([
  {
    element: <GuestRoute />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          { path: "/login", element: <Login /> },
          { path: "/forgot-password", element: <ForgotPasswordPage /> },
          { path: "/reset-password", element: <ResetPasswordPage /> },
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

          {
            path: "jobs",

            element: <JobListPage />,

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
            path: "invoices/:invoiceNumber",
            element: <InvoiceDetailPage />,
            handle: {
              breadcrumb: (match: any) => `Invoice ${match.params.invoiceNumber}`,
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
