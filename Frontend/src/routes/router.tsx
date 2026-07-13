// router.tsx

import { createBrowserRouter } from "react-router-dom";
import AppLayout from "@/layouts/AppLayout";
import JobListPage from "@/modules/Jobs/pages/JobListPage";
import JobDetailsPage from "@/modules/Jobs/pages/JobDetailPage";
import DashboardPage from "@/pages/DashboardPage";
import AuthLayout from "@/layouts/AuthLayout";
import Login from "@/pages/auth/Login";
import ForgotPassword from "@/pages/auth/ForgotPassword";
import PasswordReset from "@/pages/auth/PasswordReset";
import GuestRoute from "./GuestRoute";
import ProtectedRoute from "./ProtectedRoutes";

export const router = createBrowserRouter([
  {
    element: <GuestRoute />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          { path: "/login", element: <Login /> },
          { path: "/forgot-password", element: <ForgotPassword /> },
          { path: "/password-reset", element: <PasswordReset /> },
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
