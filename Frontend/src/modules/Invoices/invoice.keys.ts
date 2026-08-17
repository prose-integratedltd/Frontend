import type { InvoiceListParams } from "./types";

export const invoiceKeys = {
  all: ["invoices"] as const,

  lists: () =>
    [...invoiceKeys.all, "list"] as const,

  list: (params?: InvoiceListParams) =>
    [...invoiceKeys.lists(), params ?? {}] as const,

  details: () =>
    [...invoiceKeys.all, "detail"] as const,

  detail: (invoiceNumber: string) =>
    [...invoiceKeys.details(), invoiceNumber] as const,

  lineItems: (invoiceNumber: string) =>
    [...invoiceKeys.all, "line-items", invoiceNumber] as const,

  cod: (invoiceNumber: string) =>
    [...invoiceKeys.all, "cod", invoiceNumber] as const,

  codParties: (invoiceNumber: string) =>
    [...invoiceKeys.all, "cod-parties", invoiceNumber] as const,
};