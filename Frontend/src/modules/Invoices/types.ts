import type { PaginatedParams } from "@/api/types";

export interface InvoiceListItem {
  invoice_number: string;
  po_number: string | null;
  description: string;
  status: string;
  created_at: string;
  due_date: string | null;
  paid_date: string | null;
  client: number | null;
  client_name?: string;
  subtotal: number;
  vat_amount: number;
  amount: number;
  currency: string;
  job_id: string | null;
  job_type: string | null;
}

export interface InvoiceListParams extends PaginatedParams {
  page?: number;
  page_size?: number;
  ordering?: string;
  search?: string;
  status?: string;
  client?: number;
}
