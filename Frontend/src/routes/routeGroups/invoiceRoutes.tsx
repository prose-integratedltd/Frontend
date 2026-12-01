import type { RouteObject } from "react-router-dom";
import { PERMISSIONS } from "@/constants/permissions";
import InvoiceListPage from "@/modules/Invoices/pages/InvoiceListPage";
import CreateInvoicePage from "@/modules/Invoices/pages/InvoiceCreatePage";
import InvoiceSummaryPage from "@/modules/Invoices/pages/InvoiceSummaryPage";
import InvoiceDetailPage from "@/modules/Invoices/pages/InvoiceDetailPage";
import InvoiceEditPage from "@/modules/Invoices/pages/InvoiceEditPage";
import InvoiceApprovalsPage from "@/modules/Invoices/pages/InvoiceApprovalsPage";
import { breadcrumbWithParam, protectedPage } from "./protectedPage";

export const invoiceRoutes: RouteObject[] = [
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
      breadcrumb: breadcrumbWithParam("Invoice", "invoiceNumber"),
    },
  },
  {
    path: "invoices/:invoiceNumber/edit",
    element: protectedPage(PERMISSIONS.INVOICES_EDIT, <InvoiceEditPage />),
    handle: {
      breadcrumb: "Edit Invoice",
    },
  },
];
