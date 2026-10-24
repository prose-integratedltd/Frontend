export type AccountPerformancePeriod = "day" | "month" | "quarter" | "year";

export interface AccountPerformanceMetrics {
  assigned: number;
  completed: number;
  assigned_completed: number;
  open: number;
  overdue: number;
  completion_rate: number;
  completed_change: number;
  completed_change_percent: number;
  previous_completed: number;
}

export interface AccountPerformanceTrendPoint {
  period: string;
  label: string;
  completed: number;
}

export interface AccountRecentCompletion {
  id: number;
  title: string;
  completed_at: string;
}

export interface AccountPerformanceResponse {
  period: AccountPerformancePeriod;
  user: {
    id: number;
    full_name: string;
    department: string | null;
  };
  period_label: string;
  comparison_label: string;
  metrics: AccountPerformanceMetrics;
  trend: AccountPerformanceTrendPoint[];
  recent_completions: AccountRecentCompletion[];
}