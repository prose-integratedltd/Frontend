import type { RouteObject } from "react-router-dom";
import { PERMISSIONS } from "@/constants/permissions";
import TicketListPage from "@/modules/Tickets/pages/TicketListPage";
import TicketDetailPage from "@/modules/Tickets/pages/TicketDetailPage";
import TicketCreatePage from "@/modules/Tickets/pages/TicketCreatePage";
import TicketSummaryPage from "@/modules/Tickets/pages/TicketSummaryPage";
import { breadcrumbWithParam, protectedPage } from "./protectedPage";

export const ticketRoutes: RouteObject[] = [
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
      breadcrumb: breadcrumbWithParam("Ticket", "ticketId"),
    },
  },
  {
    path: "tickets/summary",
    element: protectedPage(PERMISSIONS.TICKETS_VIEW, <TicketSummaryPage />),
    handle: {
      breadcrumb: "Ticket Summary",
    },
  },
];
