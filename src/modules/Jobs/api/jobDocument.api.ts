import { API } from "@/api";
import type { JobDocument, JobDocumentUploadPayload } from "../types";

export const jobDocumentApi = {
  list: async (jobId: number | string): Promise<JobDocument[]> => {
    const { data } = await API.get(`/jobs/${jobId}/documents/`);
    return data.results ?? data;
  },

  upload: async (
    jobId: number | string,
    payload: JobDocumentUploadPayload,
  ): Promise<JobDocument> => {
    const formData = new FormData();
    formData.append("file", payload.file);
    formData.append("document_type", payload.document_type);
    if (payload.title) formData.append("title", payload.title);
    if (payload.description)
      formData.append("description", payload.description);

    const { data } = await API.post(`/jobs/${jobId}/documents/`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return data;
  },

  delete: async (jobId: number | string, documentId: number): Promise<void> => {
    await API.delete(`/jobs/${jobId}/documents/${documentId}/`);
  },
};
