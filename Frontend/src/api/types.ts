// src/features/clients/types.ts

import type { JobType } from "@/modules/Jobs/forms/configs";

export interface Client {
  id: number;

  client_name: string;

  client_address: string | null;

  client_email: string;

  is_active: boolean;

  requires_vat: boolean;

  created_at: string;

  updated_at: string;

  created_by: number | null;
}

export interface CreateClientPayload {
  client_name: string;

  client_email: string;

  client_address?: string;

  is_active?: boolean;

  requires_vat?: boolean;
}

export type UpdateClientPayload = Partial<CreateClientPayload>;

export interface ClientOption {
  label: string;
  value: number;
}

export interface Item {
  id: number;
  job: number;
  description: string;
  qty: number;
  unit: string | null;
  weight_kg: number | null;
  notes: string;
  created_by: number | null;
  created_at: string;
}

export type ItemCreatedPayLoad = Pick<Item, "description" | "qty"> &
  Partial<Pick<Item, "unit" | "weight_kg" | "notes">>;

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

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

export interface JobListParams {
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

export interface DeliveryLocation {
  id: number;
  job: number;
  item: number | null;
  address: string;
  city: string;
  state: string;
  latitude: number | null;
  longitude: number | null;
  contact_name: string;
  contact_phone: string;
  is_primary: boolean;
  created_by: number | null;
  created_at: string;
}

export type DeliveryLocationCreatePayload = Pick<DeliveryLocation, "address"> &
  Partial<
    Pick<
      DeliveryLocation,
      | "item"
      | "city"
      | "state"
      | "latitude"
      | "longitude"
      | "contact_name"
      | "contact_phone"
      | "is_primary"
    >
  >;

export const DOCUMENT_TYPES = [
  { value: "LOA", label: "Letter of Authority" },
  { value: "bl", label: "Bill of Lading (BL)" },
  { value: "awb", label: "Air Waybill (AWB)" },
  { value: "invoice", label: "Invoice" },
  { value: "receipt", label: "Receipt" },
  { value: "pre_alert", label: "Pre-Alert Document" },
  { value: "packing_list", label: "Packing List" },
  { value: "certificate", label: "Certificate" },
  { value: "POD", label: "Proof of Delivery" },
  { value: "other", label: "Other" },
] as const;

export type DocumentType = (typeof DOCUMENT_TYPES)[number]["value"];

export interface JobDocument {
  id: number;
  job: number;
  file: string;
  title: string;
  description: string;
  document_type: DocumentType;
  uploaded_by: number | null;
  uploaded_at: string;
}

export interface JobDocumentUploadPayload {
  file: File;
  title?: string;
  description?: string;
  document_type: DocumentType;
}

export type MediaType = "image" | "video";

export interface JobMedia {
  id: number;
  job: number;
  file: string;
  media_type: MediaType;
  caption: string;
  title: string | null;
  file_size: number | null;
  mime_type: string | null;
  thumbnail: string | null;
  uploaded_by: number | null;
  uploaded_at: string;
}

export interface JobMediaUploadPayload {
  file: File;
  caption?: string;
  title?: string;
}
