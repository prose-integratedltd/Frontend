import type { PaginatedResponse } from "@/api/types";
import type {
  JobCreatePayload,
  JobDetail,
  JobListItem,
  JobListParams,
  JobUpdatePayload,
} from "../types/job.types";
import { API } from "@/api";

export const jobApi = {
  list: async (
    params: JobListParams = {},
  ): Promise<PaginatedResponse<JobListItem>> => {
    const { data } = await API.get("/jobs/", { params });
    return data;
  },

  get: async (jobId: number | string): Promise<JobDetail> => {
    const { data } = await API.get(`/jobs/${jobId}/`);
    return data;
  },

  getByJobId: async (jobId: string): Promise<JobDetail> => {
    const result = await jobApi.list({ search: jobId, page_size: 100 });
    const job = result.results.find((item) => item.job_id === jobId);

    if (!job) {
      throw new Error(`Job "${jobId}" was not found.`);
    }

    return jobApi.get(job.id);
  },

  create: async (payload: JobCreatePayload): Promise<JobDetail> => {
    const { data } = await API.post("/jobs/", payload);
    return data;
  },

  update: async (
    jobId: number | string,
    payload: JobUpdatePayload,
  ): Promise<JobDetail> => {
    const { data } = await API.patch(`/jobs/${jobId}/`, payload);
    return data;
  },

  linkInvoice: async (jobId: number | string, invoiceId: string): Promise<JobDetail> => {
    const { data } = await API.patch(`/jobs/${jobId}/link-invoice/`, {
      invoice_id: invoiceId,
    });
    return data;
  },

  delete: async (jobId: number | string): Promise<void> => {
    await API.delete(`/jobs/${jobId}/`);
  },

  options: async (params?: { client?: number; invoice_isnull?: boolean }) => {
  const { data } = await API.get<PaginatedResponse<JobListItem>>("/jobs/", {
    params,
  });

  return data.results.map(job => ({
    label: `${job.job_type} - ${job.job_id}`,
    value: job.id,
  }));
},
};
