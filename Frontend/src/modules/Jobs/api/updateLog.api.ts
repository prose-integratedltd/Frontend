import { API } from "@/api";
import type {
  UpdateLog,
  UpdateLogCreatePayload,
} from "../types/timeline.types";

export const updateLogApi = {
  list: async (jobId: number | string): Promise<UpdateLog[]> => {
    const { data } = await API.get(`/jobs/${jobId}/update-logs/`);
    return data.results ?? data;
  },

  create: async (
    jobId: number | string,
    payload: UpdateLogCreatePayload,
  ): Promise<UpdateLog> => {
    const { data } = await API.post(`/jobs/${jobId}/update-logs/`, payload);
    return data;
  },

  update: async (
    jobId: number | string,
    logId: number,
    payload: Partial<Pick<UpdateLog, "is_completed">>,
  ): Promise<UpdateLog> => {
    const { data } = await API.patch(
      `/jobs/${jobId}/update-logs/${logId}/`,
      payload,
    );
    return data;
  },

  delete: async (jobId: number | string, logId: number): Promise<void> => {
    await API.delete(`/jobs/${jobId}/update-logs/${logId}/`);
  },
};
