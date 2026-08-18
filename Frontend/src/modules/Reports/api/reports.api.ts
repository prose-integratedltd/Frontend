import { API } from "@/api";
import type { PaginatedResponse } from "@/api/types";
import type {
  GeneratedReport,
  ReportCreatePayload,
  ReportListParams,
  ReportSummaryResponse,
  ReportTemplate,
  ReportTemplateCreatePayload,
  ScheduledReport,
  ScheduledReportCreatePayload,
} from "../types";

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
    const { data } = await API.get("/generated-reports/summary/");
    return data;
  },

  listTemplates: async (): Promise<PaginatedResponse<ReportTemplate> | ReportTemplate[]> => {
    const { data } = await API.get("/report-templates/");
    return data;
  },

  createTemplate: async (payload: ReportTemplateCreatePayload): Promise<ReportTemplate> => {
    const { data } = await API.post("/report-templates/", payload);
    return data;
  },

  listScheduledReports: async (): Promise<PaginatedResponse<ScheduledReport> | ScheduledReport[]> => {
    const { data } = await API.get("/scheduled-reports/");
    return data;
  },

  createScheduledReport: async (payload: ScheduledReportCreatePayload): Promise<ScheduledReport> => {
    const { data } = await API.post("/scheduled-reports/", payload);
    return data;
  },
};
