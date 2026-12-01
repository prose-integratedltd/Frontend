import { createBrowserRouter } from "react-router-dom";
import AppLayout from "@/layouts/AppLayout";
import ProtectedRoute from "./ProtectedRoutes";
import { authRoutes } from "./routeGroups/authRoutes";
import { appRoutes } from "./routeGroups";

export const router = createBrowserRouter([
  ...authRoutes,
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: "/",
        element: <AppLayout />,
        handle: {
          breadcrumb: "Home",
        },
        children: appRoutes,
      },
    ],
  },
]);
