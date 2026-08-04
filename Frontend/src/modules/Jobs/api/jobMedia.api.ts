import { API } from "@/api";
import type { JobMedia, JobMediaUploadPayload } from "../types";

export const jobMediaApi = {
  list: async (jobId: number | string): Promise<JobMedia[]> => {
    const { data } = await API.get(`/jobs/${jobId}/media/`);
    return data.results ?? data;
  },

  upload: async (
    jobId: number | string,
    payload: JobMediaUploadPayload,
  ): Promise<JobMedia> => {
    const formData = new FormData();
    formData.append("file", payload.file);
    if (payload.caption) formData.append("caption", payload.caption);
    if (payload.title) formData.append("title", payload.title);

    const { data } = await API.post(`/jobs/${jobId}/media/`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return data;
  },

  update: async (
    jobId: number | string,
    mediaId: number,
    payload: { caption?: string; title?: string },
  ): Promise<JobMedia> => {
    const { data } = await API.patch(
      `/jobs/${jobId}/media/${mediaId}/`,
      payload,
    );
    return data;
  },

  delete: async (jobId: number | string, mediaId: number): Promise<void> => {
    await API.delete(`/jobs/${jobId}/media/${mediaId}/`);
  },
};
