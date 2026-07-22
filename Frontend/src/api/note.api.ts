import api from "./main";

export interface Note {
  id: number;
  job: number;
  comment: string;
  created_by: number | null;
  created_at: string;
  updated_at: string;
}

export type NoteCreatePayload = Pick<Note, "comment">;

export const noteApi = {
  list: async (jobId: number | string): Promise<Note[]> => {
    const { data } = await api.get(`/jobs/${jobId}/notes/`);
    return data.results ?? data;
  },

  create: async (
    jobId: number | string,
    payload: NoteCreatePayload,
  ): Promise<Note> => {
    const { data } = await api.post(`/jobs/${jobId}/notes/`, payload);
    return data;
  },

  delete: async (jobId: number | string, noteId: number): Promise<void> => {
    await api.delete(`/jobs/${jobId}/notes/${noteId}/`);
  },
};
