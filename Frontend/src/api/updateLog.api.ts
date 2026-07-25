import api from "./main";

export interface UpdateLog {
  id: number;
  job: number;
  title: string;
  description: string;
  created_by: number | null;
  created_at: string;
  updated_at: string;
  is_milestone: boolean;
  is_completed: boolean;
  is_external: boolean;
}

export type UpdateLogCreatePayload = Pick<UpdateLog, "title" | "description"> &
  Partial<Pick<UpdateLog, "is_milestone" | "is_completed" | "is_external">>;

export const updateLogApi = {
  list: async (jobId: number | string): Promise<UpdateLog[]> => {
    const { data } = await api.get(`/jobs/${jobId}/update-logs/`);
    return data.results ?? data;
  },

  create: async (
    jobId: number | string,
    payload: UpdateLogCreatePayload,
  ): Promise<UpdateLog> => {
    const { data } = await api.post(`/jobs/${jobId}/update-logs/`, payload);
    return data;
  },

  update: async (
    jobId: number | string,
    logId: number,
    payload: Partial<Pick<UpdateLog, "is_completed">>,
  ): Promise<UpdateLog> => {
    const { data } = await api.patch(`/jobs/${jobId}/update-logs/${logId}/`, payload);
    return data;
  },

  delete: async (jobId: number | string, logId: number): Promise<void> => {
    await api.delete(`/jobs/${jobId}/update-logs/${logId}/`);
  },
};
