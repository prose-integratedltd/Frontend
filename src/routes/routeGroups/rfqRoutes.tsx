import type { RouteObject } from "react-router-dom";
import { PERMISSIONS } from "@/constants/permissions";
import RFQListPage from "@/modules/RFQs/pages/RFQListPage";
import RFQDetailPage from "@/modules/RFQs/pages/RFQDetailPage";
import RFQCreatePage from "@/modules/RFQs/pages/RFQCreatePage";
import RFQEditPage from "@/modules/RFQs/pages/RFQEditPage";
import RFQSummaryPage from "@/modules/RFQs/pages/RFQSummaryPage";
import { breadcrumbWithParam, protectedPage } from "./protectedPage";

export const rfqRoutes: RouteObject[] = [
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
      breadcrumb: breadcrumbWithParam("RFQ", "rfqId"),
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
];
