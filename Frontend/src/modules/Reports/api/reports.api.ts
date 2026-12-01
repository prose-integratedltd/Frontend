import { API } from "@/api";
import type { PaginatedResponse } from "@/api/types";
import type {
  GeneratedReport,
  ReportCreatePayload,
  ReportGenerationPayload,
  ReportGenerationStatus,
  ReportListParams,
  ReportPreview,
  ReportSummaryResponse,
  ReportTemplate,
  ReportTemplateCreatePayload,
  ScheduledReport,
  ScheduledReportCreatePayload,
} from "../types";

const reportingUrl = (path: string) => {
  const apiBase = new URL(API.defaults.baseURL ?? "", window.location.origin);
  const rootPath = apiBase.pathname.replace(/\/api\/v1\/?$/, "").replace(/\/$/, "");
  return `${apiBase.origin}${rootPath}/reporting/${path.replace(/^\/+/, "")}`;
};

const asFormData = (values: ReportGenerationPayload) => {
  const formData = new FormData();
  Object.entries(values).forEach(([key, value]) => {
    if (typeof value === "string" && value) formData.append(key, value);
  });
  return formData;
};

export const reportsApi = {
  list: async (params: ReportListParams = {}): Promise<PaginatedResponse<GeneratedReport>> => {
    const { data } = await API.get("/generated-reports/", { params });
    return data;
  },

  get: async (id: number): Promise<GeneratedReport> => {
    const { data } = await API.get(`/generated-reports/${id}/`);
    return data;
  },

  create: async (payload: ReportCreatePayload): Promise<GeneratedReport> => {
    const { data } = await API.post("/generated-reports/", payload);
    return data;
  },

  update: async (id: number, payload: Partial<GeneratedReport>): Promise<GeneratedReport> => {
    const { data } = await API.patch(`/generated-reports/${id}/`, payload);
    return data;
  },

  delete: async (id: number): Promise<void> => {
    await API.delete(`/generated-reports/${id}/`);
  },

  summary: async (): Promise<ReportSummaryResponse> => {
    const statuses = ["pending", "processing", "completed", "failed"] as const;
    const types = [
      "invoice",
      "job",
      "staff",
      "performance",
      "client",
      "client_invoice",
      "client_job",
      "client_warehouse",
    ];

    const [total, recent, ...breakdown] = await Promise.all([
      reportsApi.list({ page_size: 1 }),
      reportsApi.list({ page_size: 5, ordering: "-generated_at" }),
      ...statuses.map((status) => reportsApi.list({ status, page_size: 1 })),
      ...types.map((report_type) => reportsApi.list({ report_type, page_size: 1 })),
    ]);

    const statusCounts = breakdown.slice(0, statuses.length);
    const typeCounts = breakdown.slice(statuses.length);

    return {
      total_reports: total.count,
      pending_reports: statusCounts[0].count,
      processing_reports: statusCounts[1].count,
      completed_reports: statusCounts[2].count,
      failed_reports: statusCounts[3].count,
      status_breakdown: statuses.map((status, index) => ({
        status,
        count: statusCounts[index].count,
      })),
      report_type_breakdown: types
        .map((report_type, index) => ({
          report_type,
          count: typeCounts[index].count,
        }))
        .filter((item) => item.count > 0),
      recent_reports: recent.results.map((report) => ({
        id: report.id,
        title: report.title,
        report_type: report.report_type,
        status: report.status,
        format: report.format,
        generated_at: report.generated_at,
        file_size: report.file_size,
        record_count: report.record_count,
      })),
    };
  },

  listTemplates: async (
    params: { page_size?: number } = {},
  ): Promise<PaginatedResponse<ReportTemplate> | ReportTemplate[]> => {
    const { data } = await API.get("/report-templates/", { params });
    return data;
  },

  getTemplate: async (id: number): Promise<ReportTemplate> => {
    const { data } = await API.get(`/report-templates/${id}/`);
    return data;
  },

  createTemplate: async (payload: ReportTemplateCreatePayload): Promise<ReportTemplate> => {
    const { data } = await API.post("/report-templates/", payload);
    return data;
  },

  listScheduledReports: async (
    params: { page_size?: number } = {},
  ): Promise<PaginatedResponse<ScheduledReport> | ScheduledReport[]> => {
    const { data } = await API.get("/scheduled-reports/", { params });
    return data;
  },

  createScheduledReport: async (payload: ScheduledReportCreatePayload): Promise<ScheduledReport> => {
    const { data } = await API.post("/scheduled-reports/", payload);
    return data;
  },

  updateScheduledReport: async (
    id: number,
    payload: Partial<ScheduledReport>,
  ): Promise<ScheduledReport> => {
    const { data } = await API.patch(`/scheduled-reports/${id}/`, payload);
    return data;
  },

  deleteScheduledReport: async (id: number): Promise<void> => {
    await API.delete(`/scheduled-reports/${id}/`);
  },

  preview: async (payload: ReportGenerationPayload): Promise<ReportPreview> => {
    const { data } = await API.post(
      reportingUrl("preview/"),
      asFormData(payload),
      { headers: { "Content-Type": "multipart/form-data" } },
    );
    if (!data.success) {
      throw new Error(data.error ?? "Unable to preview this report.");
    }
    return data.data;
  },

  generate: async (
    payload: ReportGenerationPayload,
  ): Promise<{ report_id: number; status_url: string; download_url: string }> => {
    const { data } = await API.post(
      reportingUrl("generate/"),
      asFormData(payload),
      { headers: { "Content-Type": "multipart/form-data" } },
    );
    if (!data.success || !data.report_id) {
      throw new Error(data.error ?? "Unable to start report generation.");
    }
    return data;
  },

  status: async (id: number): Promise<ReportGenerationStatus> => {
    const { data } = await API.get(reportingUrl(`status/${id}/`));
    return data;
  },

  downloadUrl: (id: number) => reportingUrl(`download/${id}/`),
};
