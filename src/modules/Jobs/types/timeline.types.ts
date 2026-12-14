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
