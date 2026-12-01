import type { PaginatedParams } from "@/api/types";

export type RFQStatus =
  | "draft"
  | "submitted"
  | "under_review"
  | "awarded"
  | "rejected"
  | "withdrawn";

export type RFQPriority = "low" | "medium" | "high" | "urgent";

export type RFQJobType = "sea" | "air" | "transport" | "packing" | "car";

export type Currency = "USD" | "NGN" | "EUR" | "GBP";

export interface RFQReference {
  id: number;
  username?: string;
  first_name?: string;
  last_name?: string;
}

export interface RFQ {
  id: number;
  rfq_id: string;
  title: string;
  description: string;
  client?: number | null;
  client_name?: string | null;
  submitted_by?: RFQReference | null;
  job_type?: RFQJobType | null;
  status: RFQStatus;
  priority: RFQPriority;
  submission_date?: string | null;
  deadline: string;
  expected_delivery_date?: string | null;
  quoted_amount: string;
  currency: Currency;
  payment_terms?: string;
  delivery_terms?: string;
  warranty_terms?: string;
  validity_period?: number;
  notes?: string;
  internal_notes?: string;
  attachment?: string | null;
  job_id?: string | null;
  created_at: string;
  updated_at: string;
  created_by?: RFQReference;
  updated_by?: RFQReference | null;
  can_generate_job?: boolean;
}

export interface RFQListParams extends PaginatedParams {
  search?: string;
  ordering?: string;
  status?: RFQStatus;
  priority?: RFQPriority;
  job_type?: RFQJobType;
  client?: number;
  submitted_by?: number;
  created_by?: number;
}

export interface RFQCreatePayload {
  title: string;
  description: string;
  client?: number | null;
  job_type?: RFQJobType;
  status?: RFQStatus;
  priority?: RFQPriority;
  deadline: string;
  expected_delivery_date?: string;
  quoted_amount: string;
  currency?: Currency;
  payment_terms?: string;
  delivery_terms?: string;
  warranty_terms?: string;
  validity_period?: number;
  notes?: string;
  internal_notes?: string;
}

export interface RFQSummaryItem {
  id: number;
  rfq_id: string;
  title: string;
  status: RFQStatus;
  priority: RFQPriority;
  deadline: string;
  quoted_amount: number;
}

export interface RFQStatusBreakdown {
  status: string;
  count: number;
}

export interface RFQPriorityBreakdown {
  priority: string;
  count: number;
}

export interface RFQSummaryResponse {
  total_rfqs: number;
  total_quoted: number;
  overdue_count: number;
  status_breakdown: RFQStatusBreakdown[];
  priority_breakdown: RFQPriorityBreakdown[];
  recent_rfqs: RFQSummaryItem[];
}
