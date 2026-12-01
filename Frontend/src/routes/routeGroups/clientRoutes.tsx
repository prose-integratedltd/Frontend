import type { RouteObject } from "react-router-dom";
import { Navigate } from "react-router-dom";
import { PERMISSIONS } from "@/constants/permissions";
import ClientListPage from "@/modules/Clients/pages/ClientListPage";
import ClientSummaryPage from "@/modules/Clients/pages/ClientSummaryPage";
import ClientDetailPage from "@/modules/Clients/pages/ClientDetailPage";
import { breadcrumbWithParam, protectedPage } from "./protectedPage";

export const clientRoutes: RouteObject[] = [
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
      breadcrumb: breadcrumbWithParam("Client", "clientId"),
    },
  },
];
