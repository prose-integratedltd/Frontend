import { API } from "@/api";
import type { Note, NoteCreatePayload } from "../types";

export const noteApi = {
  list: async (jobId: number | string): Promise<Note[]> => {
    const { data } = await API.get(`/jobs/${jobId}/notes/`);
    return data.results ?? data;
  },

  create: async (
    jobId: number | string,
    payload: NoteCreatePayload,
  ): Promise<Note> => {
    const { data } = await API.post(`/jobs/${jobId}/notes/`, payload);
    return data;
  },

  delete: async (jobId: number | string, noteId: number): Promise<void> => {
    await API.delete(`/jobs/${jobId}/notes/${noteId}/`);
  },
};
