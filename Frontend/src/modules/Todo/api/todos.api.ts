import { API } from "@/api";
import type { PaginatedResponse } from "@/api/types";
import type { Todo, TodoCreatePayload, TodoListParams } from "../types";

const todoPageUrl = (path: string) => {
  const apiBase = new URL(API.defaults.baseURL ?? "", window.location.origin);
  const rootPath = apiBase.pathname.replace(/\/api\/v1\/?$/, "").replace(/\/$/, "");
  return `${apiBase.origin}${rootPath}/todo/${path.replace(/^\/+/, "")}`;
};

export const todosApi = {
  list: async (
    params: TodoListParams = {},
  ): Promise<PaginatedResponse<Todo>> => {
    const { data } = await API.get("/todos/", { params });
    return data;
  },

  create: async (payload: TodoCreatePayload): Promise<Todo> => {
    const { data } = await API.post("/todos/", payload);
    return data;
  },

  update: async (
    id: number,
    payload: Partial<TodoCreatePayload>,
  ): Promise<Todo> => {
    const { data } = await API.patch(`/todos/${id}/`, payload);
    return data;
  },

  delete: async (id: number): Promise<void> => {
    await API.delete(`/todos/${id}/`);
  },

  exportPdfUrl: (params: {
    date_from: string;
    date_to: string;
    include_detail: boolean;
    include_users: boolean;
    scope: "me" | "all";
  }) => {
    const query = new URLSearchParams({
      date_from: params.date_from,
      date_to: params.date_to,
      include_detail: params.include_detail ? "1" : "0",
      include_users: params.include_users ? "1" : "0",
      scope: params.scope,
    });
    return `${todoPageUrl("export/pdf/")}?${query.toString()}`;
  },
};
