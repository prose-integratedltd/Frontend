import { API } from "@/api";
import type { PaginatedResponse } from "@/api/types";
import type {
  Task,
  TaskCreatePayload,
  TaskListParams,
  TaskSummaryResponse,
  TaskUpdatePayload,
  TaskUser,
} from "../types";


export const taskApi = {
  list: async (params: TaskListParams = {}): Promise<PaginatedResponse<Task>> => {
    const { data } = await API.get("/tasks/", { params });
    return data;
  },

  get: async (id: number): Promise<Task> => {
    const { data } = await API.get(`/tasks/${id}/`);
    return data;
  },

  create: async (payload: TaskCreatePayload): Promise<Task> => {
    const { data } = await API.post("/tasks/", payload);
    return data;
  },

  update: async (id: number, payload: TaskUpdatePayload): Promise<Task> => {
    const { data } = await API.patch(`/tasks/${id}/`, payload);
    return data;
  },

  assignees: async (): Promise<TaskUser[]> => {
    const { data } = await API.get<TaskUser[]>("/tasks/assignees/");
    return data;
  },

  delete: async (id: number): Promise<void> => {
    await API.delete(`/tasks/${id}/`);
  },

  summary: async (params: Record<string, unknown> = {}): Promise<TaskSummaryResponse> => {
    const { data } = await API.get("/tasks/summary/", { params });
    return data;
  },
};
