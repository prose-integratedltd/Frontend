export type ReportStatus = "pending" | "processing" | "completed" | "failed";
export type ReportFormat = "pdf" | "excel" | "csv";
export type ReportOutputFormat = "pdf" | "excel";
export type ReportFrequency = "daily" | "weekly" | "monthly" | "quarterly";
export type ReportType =
  | "invoice"
  | "job"
  | "staff"
  | "performance"
  | "client"
  | "client_invoice"
  | "client_job"
  | "client_warehouse";
export type ReportParameters = Record<string, string | number | boolean | null>;

export const REPORT_TYPES: { value: ReportType; label: string }[] = [
  { value: "invoice", label: "Invoice" },
  { value: "job", label: "Job" },
  { value: "staff", label: "Staff performance" },
  { value: "performance", label: "Performance" },
  { value: "client", label: "Client comprehensive" },
  { value: "client_invoice", label: "Client invoice" },
  { value: "client_job", label: "Client job" },
  { value: "client_warehouse", label: "Client warehouse" },
];

export const REPORT_FORMATS: { value: ReportOutputFormat; label: string }[] = [
  { value: "pdf", label: "PDF" },
  { value: "excel", label: "Excel" },
];

export interface ReportSummaryRecord {
  id: number;
  title: string;
  report_type: string;
  status: ReportStatus;
  format: ReportFormat;
  generated_at: string | null;
  file_size: number;
  record_count: number;
}

export interface ReportStatusBreakdown {
  status: ReportStatus;
  count: number;
}

export interface ReportTypeBreakdown {
  report_type: string;
  count: number;
}

export interface ReportSummaryResponse {
  total_reports: number;
  pending_reports: number;
  processing_reports: number;
  completed_reports: number;
  failed_reports: number;
  status_breakdown: ReportStatusBreakdown[];
  report_type_breakdown: ReportTypeBreakdown[];
  recent_reports: ReportSummaryRecord[];
}

export interface ReportTemplateCreatePayload {
  name: string;
  description?: string;
  report_type: ReportType;
  default_parameters?: ReportParameters;
  is_public?: boolean;
}

export interface ScheduledReportCreatePayload {
  name: string;
  report_type: ReportType;
  format?: ReportOutputFormat;
  frequency: ReportFrequency;
  next_run: string;
  parameters?: ReportParameters;
  is_active?: boolean;
}

export interface GeneratedReport {
  id: number;
  title: string;
  report_type: string;
  format: ReportFormat;
  parameters: ReportParameters;
  file: string | null;
  file_size: number;
  status: ReportStatus;
  error_message: string;
  generated_by:
    | number
    | {
        id: number;
        username: string;
        email?: string;
      }
    | null;
  generated_at: string;
  record_count: number;
  generation_time: number;
}

export interface ScheduledReport {
  id: number;
  name: string;
  report_type: string;
  format: ReportFormat;
  parameters: ReportParameters;
  frequency: ReportFrequency;
  next_run: string;
  last_run: string | null;
  is_active: boolean;
  created_by:
    | number
    | {
        id: number;
        username: string;
      }
    | null;
  created_at: string;
  updated_at: string;
}

export interface ReportTemplate {
  id: number;
  name: string;
  description: string;
  report_type: string;
  default_parameters: ReportParameters;
  is_public: boolean;
  created_by:
    | number
    | {
        id: number;
        username: string;
      }
    | null;
  created_at: string;
  updated_at: string;
}

export interface ReportDashboard {
  id: number;
  name: string;
  description: string;
  layout: Record<string, unknown>;
  created_by:
    | number
    | {
        id: number;
        username: string;
      }
    | null;
  created_at: string;
  updated_at: string;
}

export interface ReportListParams {
  page?: number;
  page_size?: number;
  search?: string;
  ordering?: string;
  status?: ReportStatus;
  report_type?: string;
  format?: ReportFormat;
  generated_by?: number;
}

export interface ReportCreatePayload {
  title: string;
  report_type: ReportType;
  format?: ReportFormat;
  parameters?: ReportParameters;
  status?: ReportStatus;
  file?: string | null;
  file_size?: number;
  record_count?: number;
  generation_time?: number;
}

export interface ReportGenerationPayload {
  report_type: ReportType;
  format: ReportOutputFormat;
  date_from?: string;
  date_to?: string;
  department?: string;
  client?: string;
  status?: string;
  job_type?: string;
  created_by?: string;
  user_id?: string;
}

export interface ReportPreview {
  record_count: number;
  summary?: Record<string, unknown>;
  sample_records?: Record<string, unknown>[];
}

export interface ReportGenerationStatus {
  status: ReportStatus;
  title: string;
  generated_at: string | null;
  generation_time: number;
  download_url?: string;
  error_message?: string;
}
