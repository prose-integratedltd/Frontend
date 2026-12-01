export type Priority = "low" | "medium" | "high" | "critical";

export type Status =
  | "open"
  | "in_progress"
  | "pending"
  | "resolved"
  | "closed"
  | "reopened";

export type Category =
  | "technical"
  | "billing"
  | "general"
  | "complaint"
  | "feature_request"
  | "bug_report";

export type Action =
  | "created"
  | "updated"
  | "assigned"
  | "status_changed"
  | "priority_changed"
  | "commented"
  | "attachment_added"
  | "resolved"
  | "closed"
  | "reopened";

// UI Display Maps
export const TICKET_PRIORITY_MAP: Record<Priority, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
  critical: "Critical",
};

export const TICKET_STATUS_MAP: Record<Status, string> = {
  open: "Open",
  in_progress: "In Progress",
  pending: "Pending",
  resolved: "Resolved",
  closed: "Closed",
  reopened: "Reopened",
};

export const TICKET_CATEGORY_MAP: Record<Category, string> = {
  technical: "Technical Support",
  billing: "Billing",
  general: "General Inquiry",
  complaint: "Complaint",
  feature_request: "Feature Request",
  bug_report: "Bug Report",
};

// Simple User reference representation returned by Django serializers
export interface UserSummary {
  id: number;
  username: string;
  full_name?: string;
  email?: string;
  first_name?: string;
  last_name?: string;
}

// Core Django Models as TypeScript Interfaces
export interface Ticket {
  id: number;
  title: string;
  description: string;
  category: Category;
  priority: Priority;
  status: Status;
  created_by: number;
  created_by_info?: UserSummary;
  assigned_to: number | null;
  assigned_to_info?: UserSummary | null;
  assignment_options?: TicketAssignmentOptions | null;
  created_at: string;
  updated_at: string;
  resolved_at: string | null;
  closed_at: string | null;
  department: string | null;
  due_date: string | null;
  resolution_notes: string | null;
  auto_assigned: boolean;

  // Optional nested relationships if included in DRF serializer
  comments?: TicketComment[];
  attachments?: TicketAttachment[];
  activities?: TicketActivity[];
}

export interface TicketComment {
  id: number;
  ticket: number;
  user: number;
  user_info?: UserSummary | null;
  comment: string;
  created_at: string;
  is_internal: boolean;
}

export interface TicketAttachment {
  id: number;
  ticket: number;
  uploaded_by: UserSummary;
  file: string;
  filename: string;
  uploaded_at: string;
}

export interface TicketActivity {
  id: number;
  ticket: number;
  user: number;
  user_info?: UserSummary | null;
  action: Action;
  description: string;
  timestamp: string;
  old_value: string | null;
  new_value: string | null;
}

export interface TicketAssignmentOptions {
  can_assign: boolean;
  assignees: UserSummary[];
}

export interface TicketAssignmentRule {
  id: number;
  name: string;
  is_active: boolean;
  priority: number;
  category: Category | null;
  department: string | null;
  ticket_priority: Priority | null;
  assign_to: UserSummary;
}

// Server Table & Query Parameters
export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface TicketQueryParams {
  page?: number;
  page_size?: number;
  ordering?: string;
  search?: string;
  status?: Status;
  priority?: Priority;
  category?: Category;
  assigned_to?: number;
  created_by?: number;
}


export type TimeRangeOption = "7d" | "30d" | "month" | "all";

export interface ITLeaderboardItem {
  id: number | string;
  name: string;
  resolved_count: number;
}

export interface TicketStatisticsResponse {
  total: number;
  open: number;
  in_progress: number;
  resolved: number;
  closed: number;
  critical: number;
  high: number;
  medium: number;
  low: number;
  last_7_days: number;
  last_30_days: number;
  avg_resolution_time: number | null;
  it_leaderboard?: ITLeaderboardItem[];
}
