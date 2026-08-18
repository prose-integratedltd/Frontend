export type ReportStatus = "pending" | "processing" | "completed" | "failed";
export type ReportFormat = "pdf" | "excel" | "csv";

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
  report_type: string;
  default_parameters?: Record<string, any>;
  is_public?: boolean;
}

export interface ScheduledReportCreatePayload {
  name: string;
  report_type: string;
  format?: ReportFormat;
  frequency: "daily" | "weekly" | "monthly" | "quarterly";
  next_run: string;
  parameters?: Record<string, any>;
  is_active?: boolean;
}

export interface GeneratedReport {
  id: number;
  title: string;
  report_type: string;
  format: ReportFormat;
  parameters: Record<string, any>;
  file: string | null;
  file_size: number;
  status: ReportStatus;
  error_message: string;
  generated_by: {
    id: number;
    username: string;
    email?: string;
  } | null;
  generated_at: string;
  record_count: number;
  generation_time: number;
}

export interface ScheduledReport {
  id: number;
  name: string;
  report_type: string;
  format: ReportFormat;
  parameters: Record<string, any>;
  frequency: "daily" | "weekly" | "monthly" | "quarterly";
  next_run: string;
  last_run: string | null;
  is_active: boolean;
  created_by: {
    id: number;
    username: string;
  } | null;
  created_at: string;
  updated_at: string;
}

export interface ReportTemplate {
  id: number;
  name: string;
  description: string;
  report_type: string;
  default_parameters: Record<string, any>;
  is_public: boolean;
  created_by: {
    id: number;
    username: string;
  } | null;
  created_at: string;
  updated_at: string;
}

export interface ReportDashboard {
  id: number;
  name: string;
  description: string;
  layout: Record<string, any>;
  created_by: {
    id: number;
    username: string;
  } | null;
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
  report_type: string;
  format?: ReportFormat;
  parameters?: Record<string, any>;
  status?: ReportStatus;
  file?: string | null;
  file_size?: number;
  record_count?: number;
  generation_time?: number;
}
