// router.tsx

import { createBrowserRouter } from "react-router-dom";
import AppLayout from "@/layouts/AppLayout";
import JobListPage from "@/modules/Jobs/pages/JobListPage";
import JobDetailsPage from "@/modules/Jobs/pages/detail/JobDetailPage";
import DashboardPage from "@/pages/DashboardPage";
import AuthLayout from "@/layouts/AuthLayout";
import Login from "@/pages/auth/Login";
import GuestRoute from "./GuestRoute";
import ProtectedRoute from "./ProtectedRoutes";
import ForgotPasswordPage from "@/pages/auth/ForgotPasswordPage";
import ResetPasswordPage from "@/pages/auth/ResetPasswordPage";
import CreateJobPage from "@/modules/Jobs/pages/CreateJobPage";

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
