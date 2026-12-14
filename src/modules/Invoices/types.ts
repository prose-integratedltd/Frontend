import type { PaginatedParams } from "@/api/types";

/* =========================================================
 * ENUMS / CONSTANTS
 * ========================================================= */

export type InvoiceStatus =
  | "draft"
  | "submitted"
  | "paid"
  | "cancelled"
  | "overdue"
  | "critical_overdue";

export type InvoiceApprovalStatus =
  | "not_started"
  | "pending"
  | "approved"
  | "rejected"
  | "changes_requested";

export type InvoiceApprovalStepStatus = "pending" | "waiting" | "approved" | "rejected";

export interface InvoiceApprover {
  id: number;
  name: string;
  email: string;
}

export interface InvoiceApprovalStep {
  id: number;
  workflow_version: number;
  sequence: number;
  approver: number;
  approver_name: string;
  status: InvoiceApprovalStepStatus;
  assigned_by: number | null;
  decided_by: number | null;
  decided_by_name: string | null;
  comment: string;
  created_at: string;
  decided_at: string | null;
}

export interface InvoiceApprovalEvent {
  id: number;
  step: number | null;
  actor: number | null;
  actor_name: string | null;
  previous_approver: number | null;
  previous_approver_name: string | null;
  new_approver: number | null;
  new_approver_name: string | null;
  action: string;
  comment: string;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface InvoiceApprovalWorkflow {
  invoice_number: string;
  approval_status: InvoiceApprovalStatus;
  current_version: number;
  steps: InvoiceApprovalStep[];
  events: InvoiceApprovalEvent[];
  can_configure?: boolean;
  can_reassign?: boolean;
  can_decide?: boolean;
}

export type InvoiceCurrency = "USD" | "NGN" | "EUR" | "GBP";

/* =========================================================
 * RAW API TYPES
 *
 * These types represent the exact JSON returned by DRF.
 * Django DecimalField values arrive as strings.
 * ========================================================= */

export interface InvoiceApi {
  invoice_number: string;
  po_number: string | null;
  description: string;

  status: InvoiceStatus;
  approval_status?: InvoiceApprovalStatus;

  created_at: string;
  submitted_at: string | null;
  due_date: string | null;
  paid_date: string | null;

  subtotal: string;
  vat_rate: string;
  vat_amount: string;
  amount: string;

  currency: InvoiceCurrency;

  department: string | null;

  job_id: string | null;
  job_type: string | null;

  client: number | null;
  client_name: string | null;

  created_by: number;
}

export interface InvoiceLineItemApi {
  id: number;
  description: string;

  quantity: string;
  unit_price: string;
  amount: string;

  order: number;

  created_at: string;
  updated_at: string;

  invoice: string;
}

export interface InvoiceCODApi {
  invoice: string;

  percentage: string;
  third_party_total: string;
  cod_amount: string;

  created_at: string;
  updated_at: string;
}

export interface InvoiceCODPartyApi {
  id: number;

  name: string;
  amount: string;
  order: number;

  cod: string;
}

/* =========================================================
 * APPLICATION TYPES
 *
 * These are the types used by React components/hooks.
 * Decimal values have been normalized to numbers.
 * ========================================================= */

export interface Invoice {
  invoice_number: string;
  po_number: string | null;
  description: string;

  status: InvoiceStatus;
  approval_status?: InvoiceApprovalStatus;

  created_at: string;
  submitted_at: string | null;
  due_date: string | null;
  paid_date: string | null;

  subtotal: number;
  vat_rate: number;
  vat_amount: number;
  amount: number;

  currency: InvoiceCurrency;

  department: string | null;

  job_id: string | null;
  job_type: string | null;

  client: number | null;
  client_name: string | null;

  created_by: number;
}

export interface InvoiceLineItem {
  id: number;
  description: string;

  quantity: number;
  unit_price: number;
  amount: number;

  order: number;

  created_at: string;
  updated_at: string;

  invoice: string;
}

export interface InvoiceCOD {
  invoice: string;

  percentage: number;
  third_party_total: number;
  cod_amount: number;

  created_at: string;
  updated_at: string;
}

export interface InvoiceCODParty {
  id?:number;

  name: string;
  amount: number;
  order?: number;

  cod?: string|null;
}

/* =========================================================
 * LIST PARAMETERS
 * ========================================================= */

export interface InvoiceListParams extends PaginatedParams {
  page?: number;
  page_size?: number;

  ordering?: string;
  search?: string;

  status?: InvoiceStatus;
  client?: number;
  currency?: InvoiceCurrency;
  job_type?: string;
  job_id?: string;
  department?: string;
  created_after?: string;
  created_before?: string;
  due_after?: string;
  due_before?: string;
  min_amount?: string;
  max_amount?: string;
}

/* =========================================================
 * CREATE / UPDATE PAYLOADS
 * ========================================================= */

export interface InvoiceItem {
  id?: number;
  description: string;
  quantity: number;
  unit_price: number;
  amount: number;
}

export interface CreateInvoicePayload {
  client: number;
  currency: string;

  client_email?: string;

  job_type?: string | null;
  job_id?: string | null;

  po_number?: string;
  description?: string;

  department?: string | null;

  items?: Omit<InvoiceItem, "id" | "amount">[];
}

export interface UpdateInvoicePayload
  extends Partial<CreateInvoicePayload> {
  status?: InvoiceStatus;
}

/* =========================================================
 * COD PAYLOAD
 * ========================================================= */

export interface SaveCODPayload {
  percentage: number;

  parties: {
    id?: number;
    name: string;
    amount: number;
    order?: number;
  }[];
}

/* =========================================================
 * OTHER API DATA
 * ========================================================= */

export interface JobDocument {
  id: number;
  job: number;
  file: string;
  title: string;
  description: string | null;
  document_type: string;
  uploaded_by: number | null;
  uploaded_at: string;
}

/* =========================================================
 * NORMALIZERS
 * ========================================================= */

export const normalizeInvoice = (
  data: InvoiceApi,
): Invoice => ({
  ...data,

  subtotal: Number(data.subtotal),
  vat_rate: Number(data.vat_rate),
  vat_amount: Number(data.vat_amount),
  amount: Number(data.amount),
});

export const normalizeInvoiceLineItem = (
  data: InvoiceLineItemApi,
): InvoiceLineItem => ({
  ...data,

  quantity: Number(data.quantity),
  unit_price: Number(data.unit_price),
  amount: Number(data.amount),
});

export const normalizeInvoiceCOD = (
  data: InvoiceCODApi,
): InvoiceCOD => ({
  ...data,

  percentage: Number(data.percentage),
  third_party_total: Number(data.third_party_total),
  cod_amount: Number(data.cod_amount),
});

export const normalizeInvoiceCODParty = (
  data: InvoiceCODPartyApi,
): InvoiceCODParty => ({
  ...data,

  amount: Number(data.amount),
});

export interface InvoiceStatusBreakdown {
  status: InvoiceStatus | string;
  count: number;
}

export interface InvoiceCurrencyBreakdown {
  currency: InvoiceCurrency | string;
  count: number;
  total_amount: number | string;
}

export interface InvoiceRecentItem {
  invoice_number: string;
  client_name: string | null;
  status: InvoiceStatus;
  amount: string | number;
  currency: InvoiceCurrency;
  created_at: string;
}

export interface InvoiceSummaryResponse {
  total_invoices: number;
  draft_invoices: number;
  submitted_invoices: number;
  overdue_invoices: number;
  paid_invoices: number;
  total_revenue: number;
  status_breakdown: InvoiceStatusBreakdown[];
  currency_breakdown: InvoiceCurrencyBreakdown[];
  recent_invoices: InvoiceRecentItem[];
}

export interface InvoiceListItem {
  invoice_number: string;
  client_name: string | null;
  created_by_name: string | null;

  description: string;
  status: InvoiceStatus;
  amount: string;
  currency: InvoiceCurrency;
  created_at: string;
}