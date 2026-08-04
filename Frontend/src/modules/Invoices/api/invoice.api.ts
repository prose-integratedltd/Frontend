
import { API } from "@/api";
import type { PaginatedResponse } from "@/api/types";
import type { InvoiceListItem, InvoiceListParams } from "@/modules/Invoices/types";

export const invoiceApi = {
  list: async (params: InvoiceListParams = {}): Promise<PaginatedResponse<InvoiceListItem>> => {
    const { data } = await API.get("/invoices/", { params });
    return data;
  },

  get: async (invoiceNumber: string): Promise<InvoiceListItem> => {
    const { data } = await API.get(`/invoices/${invoiceNumber}/`);
    return data;
  },

  create: async (payload: Record<string, unknown>): Promise<InvoiceListItem> => {
    const { data } = await API.post("/invoices/", payload);
    return data;
  },

  update: async (invoiceNumber: string, payload: Record<string, unknown>): Promise<InvoiceListItem> => {
    const { data } = await API.patch(`/invoices/${invoiceNumber}/`, payload);
    return data;
  },

  delete: async (invoiceNumber: string): Promise<void> => {
    await API.delete(`/invoices/${invoiceNumber}/`);
  },
};
