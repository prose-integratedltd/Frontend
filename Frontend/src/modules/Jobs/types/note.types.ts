
export interface Note {
  id: number;
  job: number;
  comment: string;
  created_by: number | null;
  created_at: string;
  updated_at: string;
}

export type NoteCreatePayload = Pick<Note, "comment">;
