import { useQuery, keepPreviousData } from "@tanstack/react-query";

import { invoiceApi } from "../api/invoice.api";
import { invoiceKeys } from "../invoice.keys";

import type { InvoiceListParams } from "../types";

/* =========================================================
 * INVOICE LIST
 * ========================================================= */

export const useInvoices = (params?: InvoiceListParams) => {
  return useQuery({
    queryKey: invoiceKeys.list(params),

    queryFn: () => invoiceApi.list(params),

    placeholderData: keepPreviousData,
  });
};

/* =========================================================
 * INVOICE DETAIL
 * ========================================================= */

export const useInvoice = (invoiceNumber?: string) => {
  return useQuery({
    queryKey: invoiceNumber
      ? invoiceKeys.detail(invoiceNumber)
      : invoiceKeys.details(),

    queryFn: () => invoiceApi.get(invoiceNumber!),

    enabled: Boolean(invoiceNumber),
  });
};

/* =========================================================
 * LINE ITEMS
 * ========================================================= */

export const useInvoiceLineItems = (invoiceNumber?: string) => {
  return useQuery({
    queryKey: invoiceNumber
      ? invoiceKeys.lineItems(invoiceNumber)
      : [...invoiceKeys.all, "line-items", "disabled"],

    queryFn: () => invoiceApi.getLineItems(invoiceNumber!),

    enabled: Boolean(invoiceNumber),
  });
};

/* =========================================================
 * COD
 * ========================================================= */

export const useInvoiceCOD = (invoiceNumber?: string) => {
  return useQuery({
    queryKey: invoiceNumber
      ? invoiceKeys.cod(invoiceNumber)
      : [...invoiceKeys.all, "cod", "disabled"],

    queryFn: () => invoiceApi.getCOD(invoiceNumber!),

    enabled: Boolean(invoiceNumber),
  });
};

/* =========================================================
 * COD PARTIES
 * ========================================================= */

export const useInvoiceCODParties = (invoiceNumber?: string) => {
  return useQuery({
    queryKey: invoiceNumber
      ? invoiceKeys.codParties(invoiceNumber)
      : [...invoiceKeys.all, "cod-parties", "disabled"],

    queryFn: () => invoiceApi.getCODParties(invoiceNumber!),

    enabled: Boolean(invoiceNumber),
  });
};
