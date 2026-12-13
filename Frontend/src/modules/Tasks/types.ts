export interface TaskUser {
  id: number;
  username: string;
}

export type TaskStatus = "ASSGND" | "ACK" | "INPROG" | "COMP";
export const TASK_STATUS_MAP: Record<TaskStatus, string> = {
  ASSGND: "Assigned",
  ACK: "Acknowledged",
  INPROG: "In Progress",
  COMP: "Completed",
};
export interface Task {
  id: number;

  title: string;
  description: string;

  assigned_by: TaskUser;
  assigned_to: TaskUser;
  created_by: TaskUser | null;

  status: TaskStatus;
  expected_duration: string;

  proposed_start_date: string;
  actual_start_datetime: string | null;
  completed_datetime: string | null;

  created_at: string;
  updated_at: string;
  actual_duration?: string | null;
  is_overdue?: boolean;
}

export interface TaskCreatePayload {
  title: string;
  description: string;
  assigned_to: number;
  expected_duration: string;
  proposed_start_date: string;
}

export interface TaskUpdatePayload {
  status: TaskStatus;
  actual_start_datetime: string | null;
  completed_datetime: string | null;
}

export interface TaskListParams {
  page?: number;
  page_size?: number;

  search?: string;
  ordering?: string;

  status?: TaskStatus;
  assigned_by__username?: string;
  assigned_to__username?: string;
  is_overdue?: boolean;
  created_by__username?: string;
}

export interface TaskSummaryUserStats {
  username: string;
  total: number;
  completed: number;
  completion_rate: number;
}

export interface TaskSummaryDayItem {
  date: string;
  count: number;
}

export interface TaskSummaryMonthItem {
  month: string;
  count: number;
}

export interface TaskSummaryTopAssignedBy {
  username: string;
  count: number;
}

export interface TaskSummaryResponse {
  total_tasks: number;
  completed_tasks: number;
  overdue_tasks: number;
  avg_completion_rate: number;
  completion_by_user: TaskSummaryUserStats[];
  busiest_days: TaskSummaryDayItem[];
  busiest_months: TaskSummaryMonthItem[];
  top_assigned_by: TaskSummaryTopAssignedBy | null;
}
