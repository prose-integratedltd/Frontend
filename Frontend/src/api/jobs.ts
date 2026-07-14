// src/api/jobs.ts

import type { Job } from "@/modules/Jobs/features/jobs.columns";
import { type PaginatedResponse } from "@/components/data-table/types";
import api from "./client";

const JOBS_ENDPOINT = "/v1/jobs/";

export const JobAPI = {
  /**
   * Fetch paginated and filtered list of jobs from DRF
   */
  list: async (
    params: Record<string, string>,
  ): Promise<PaginatedResponse<Job>> => {
    // Utilizes interceptors automatically (handling token refresh, retries, credentials, etc.)
    const response = await api.get<PaginatedResponse<Job>>(JOBS_ENDPOINT, {
      params,
    });
    return response.data;
  },

  /**
   * Fetch a single job details
   */
  get: async (id: string): Promise<Job> => {
    const response = await api.get<Job>(`${JOBS_ENDPOINT}${id}/`);
    return response.data;
  },

  /**
   * Create a new job
   */
  create: async (data: Omit<Job, "id" | "created_at">): Promise<Job> => {
    const response = await api.post<Job>(JOBS_ENDPOINT, data);
    return response.data;
  },

  /**
   * Update an existing job details (Partial update)
   */
  update: async (id: string, data: Partial<Job>): Promise<Job> => {
    const response = await api.patch<Job>(`${JOBS_ENDPOINT}${id}/`, data);
    return response.data;
  },

  /**
   * Delete a job
   */
  delete: async (id: string): Promise<void> => {
    await api.delete(`${JOBS_ENDPOINT}${id}/`);
  },
};
