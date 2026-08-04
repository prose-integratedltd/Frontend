import type { PaginatedParams } from "@/api/types";
import type { JobDocument } from "./document.types";
import type { Item } from "./item.types";
export interface JobNote {
  id: number;
  author_username: string;
  content: string;
  is_internal: boolean;
  created_at: string;
}
export type JobType =
  | "sea"
  | "air"
  | "transport"
  | "packing"
  | "car_hire"
  | "letter_delivery"
  | "others";

export interface JobDetail {
  id: number;
  job_id: string;
  job_type: JobType;
  client: number;
  po_number: string | null;
  invoice_id: string | null;
  status: JobStatus;
  description: string;
  created_by: number | null;
  updated_by: number | null;
  created_at: string;
  updated_at: string;
  completed_at: string | null;
  [key: string]: unknown;
}

export type JobStatus =
  | "pending"
  | "in_progress"
  | "on_hold"
  | "completed"
  | "cancelled";

export interface JobListItem {
  id: number;
  job_id: string;
  job_type: JobType;
  client: number;
  client_name?: string;
  status: JobStatus;
  po_number: string | null;
  invoice_id: string | null;
  created_at: string;
  updated_at: string;
  invoice_status?: string;
}

export interface JobListParams extends PaginatedParams {
  page?: number;
  page_size?: number;
  ordering?: string;
  search?: string;
  job_type?: JobType;
  status?: JobStatus;
  client?: number;
}

export type JobCreatePayload = Record<string, unknown> & { job_type: JobType };
export type JobUpdatePayload = Record<string, unknown>;

export interface JobSummaryParams {
  search?: string;
  status?: JobStatus;
  job_type?: JobType;
  department?: string;
  sort?: string;
}

export interface JobSummaryStat {
  label: string;
  value: number | string | null;
  description: string;
}

export interface JobSummaryBreakdown {
  name: string;
  count: number;
}

export interface JobSummaryResponse {
  total_jobs: number;
  completed_jobs: number;
  in_progress_jobs: number;
  pending_jobs: number;
  on_hold_jobs: number;
  cancelled_jobs: number;
  overdue_jobs: number;
  avg_completion_hours: number | null;
  status_breakdown: JobSummaryBreakdown[];
  type_breakdown: JobSummaryBreakdown[];
  department_breakdown: JobSummaryBreakdown[];
  recent_jobs: Array<{
    id: number;
    job_id: string;
    job_type: JobType;
    status: JobStatus;
    created_at: string;
    updated_at: string;
    po_number: string | null;
    invoice_id: string | null;
  }>;
}

export interface FullJobDetail {
  id: number;
  job_id: string;
  job_type:
    | "SEA_CLEARING"
    | "AIR_CLEARING"
    | "TRANSPORT"
    | "PACKING_MOVING"
    | "CAR_HIRE"
    | "LETTER_DELIVERY";
  status: "PENDING" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";
  reference_number: string | null;
  created_by_username: string;
  assigned_to_username: string | null;
  created_at: string;
  updated_at: string;

  notes: JobNote[];
  documents: JobDocument[];
  items: Item[];
  delivery_locations: Location[];

  sea_details?: {
    vessel_name: string;
    voyage_number: string;
    container_number: string;
    bill_of_lading: string;
    port_of_loading: string;
    port_of_discharge: string;
    eta: string | null;
  };
  air_details?: {
    airline: string;
    flight_number: string;
    air_waybill: string;
    airport_of_departure: string;
    airport_of_destination: string;
    eta: string | null;
  };
  transport_details?: {
    driver_name: string;
    vehicle_registration: string;
    transporter_name: string;
    cargo_type: string;
  };
  packing_details?: {
    survey_date: string | null;
    packing_start_date: string | null;
    moving_date: string | null;
    storage_required: boolean;
    storage_duration_days: number;
  };
  car_hire_details?: {
    vehicle_class: string;
    start_date: string;
    end_date: string;
    chauffeur_driven: boolean;
    chauffeur_name: string | null;
  };
  letter_details?: {
    recipient_name: string;
    tracking_number: string;
    delivery_urgency: string;
    requires_signature: boolean;
  };
}
