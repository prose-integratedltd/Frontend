export interface Todo {
  id: number;
  user: number;
  title: string;
  is_completed: boolean;
  date: string;
  created_at: string;
  updated_at: string;
  order: number;
}

export interface TodoListParams {
  page?: number;
  page_size?: number;
  search?: string;
  ordering?: string;
  date?: string;
  "date__gte"?: string;
  "date__lte"?: string;
  is_completed?: boolean | string;
}

export interface TodoCreatePayload {
  title: string;
  date: string;
  is_completed?: boolean;
  order?: number;
}

export interface TodoReportParams {
  date_from: string;
  date_to: string;
  include_detail: boolean;
  include_users: boolean;
  scope: "me" | "all";
}
