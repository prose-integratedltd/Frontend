import api from "./client";
import type { Job } from "@/modules/Jobs/features/jobs.columns";
import type { FullJobDetail, JobNote, JobDocument } from "@/modules/Jobs/types";
import { type PaginatedResponse } from "@/components/data-table/types";

const JOBS_ENDPOINT = "/jobs/";

export const JobAPI = {
  /**
   * Fetch paginated and filtered list of jobs from DRF
   */
  list: async (
    params: Record<string, string>,
  ): Promise<PaginatedResponse<Job>> => {
    const response = await api.get<PaginatedResponse<Job>>(JOBS_ENDPOINT, {
      params,
    });
    return response.data;
  },

  /**
   * Fetch a single polymorphic job's comprehensive details
   */
  get: async (id: number): Promise<FullJobDetail> => {
    const response = await api.get<FullJobDetail>(`${JOBS_ENDPOINT}${id}/`);
    return response.data;
  },

  /**
   * Create a new polymorphic job instance along with its base operational parameters
   */
  create: async (data: Partial<FullJobDetail>): Promise<FullJobDetail> => {
    const response = await api.post<FullJobDetail>(JOBS_ENDPOINT, data);
    return response.data;
  },

  /**
   * Update an existing job root (Partial update)
   */
  update: async (id: number, data: Partial<FullJobDetail>): Promise<FullJobDetail> => {
    const response = await api.patch<FullJobDetail>(`${JOBS_ENDPOINT}${id}/`, data);
    return response.data;
  },

  /**
   * Delete a job aggregate root from the enterprise system
   */
  delete: async (id: number): Promise<void> => {
    await api.delete(`${JOBS_ENDPOINT}${id}/`);
  },

  /**
   * Append an operational internal audit memo log note to the specific Job context
   */
  addNote: async (id: number, data: { content: string; is_internal?: boolean }): Promise<JobNote> => {
    const response = await api.post<JobNote>(`${JOBS_ENDPOINT}${id}/notes/`, data);
    return response.data;
  },

  /**
   * Attach official paperwork, shipping permits, or customs bills to the Job context via MultiPart form-data
   */
  uploadDocument: async (id: number, formData: FormData): Promise<JobDocument> => {
    const response = await api.post<JobDocument>(`${JOBS_ENDPOINT}${id}/documents/`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  },

  /**
   * Save physical inspection photos, condition logs, or arrival confirmation media assets via MultiPart form-data
   */
  uploadMedia: async (id: number, formData: FormData): Promise<any> => {
    const response = await api.post<any>(`${JOBS_ENDPOINT}${id}/media/`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  },
};