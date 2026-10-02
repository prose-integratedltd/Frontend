export type RoleType =
  | "EXECUTIVE "
  | "OPERATIONS_MANAGER"
  | "FINANCE"
  | "CUSTOMER_CARE"
  | "WAREHOUSE"
  | "TRANSPORT"
  | "ADMIN";

export type JobType =
  | "SEA_CLEARING"
  | "AIR_CLEARING"
  | "TRANSPORT"
  | "PACKING_MOVING"
  | "CAR_HIRE"
  | "LETTER_dELIVERY"
  | "OTHER";

export type JobStatus =
  | "DRAFT"
  | "PENDING"
  | "IN_PROGRESS"
  | "DISPATCHED"
  | "COMPLETED"
  | "CANCELLED";

export type PriorityLevel = "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";

export interface KPIMetric {
  id: string;
  label: string;
  value: number | string;
  unit?: string;
  changePct: number;
  trendDirection: "up" | "down" | "neutral";
  comparisonPeriod: string;
  status: "normal" | "warning" | "critical";
  sparkline: number[];
}

export interface RecentJobSummary {
  job_id: string;
  job_type: JobType;
  client_name: string;
  status: JobStatus;
  department: string;
  eta: string | null;
  ata: string | null;
  assinged_driver?: string;
  created_at: string;
}

export interface RFQSummary {
  rfq_id: string;
  client_name: string;
  job_type: JobType;
  quote_amount: number;
  currency: string;
  priority: PriorityLevel;
  deadline: string;
}

export interface AlertItem {
  id: string;
  category:
    | "SLA_VIOLATION"
    | "MAINTENANCE_DUE"
    | "UNINVOICED_JOB"
    | "OVERDUE_RFQ"
    | "DELAYED_DELIVERY";
  title: string;
  description: string;
  priority: PriorityLevel;
  created_at: string;
  action_url?: string;
}

export interface ActivityFeedItem {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  entity_type: "JOB" | "DOCUMENT" | "RFQ" | "TICKET" | "ASSET" | "INVOICE";
  description: string;
}

export interface ChartTimeSeriesPoint {
  date: string;
  revenue: number;
  target: number;
  jobs_completed: number;
}

export interface ChartWorkloadPoint {
  department: string;
  active_jobs: number;
  capacity: number;
}

export interface DashboardResponse {
  meta: {
    generated_at: string;
    execution_time_ms: number;
    user_role: RoleType;
    user_permissions: string[];
  };
  summary: Partial<
    Record<
      | "active_jobs"
      | "revenue_mtd"
      | "completion_rate"
      | "uninvoiced_jobs"
      | "open_tickets",
      KPIMetric
    >
  >;
  charts: {
    revenue_trend: ChartTimeSeriesPoint[];
    department_workload: ChartWorkloadPoint[];
    job_by_status: Record<JobStatus, number>;
  };
  tables: {
    recent_jobs: RecentJobSummary[];
    delayed_jobs: RecentJobSummary[];
    pending_rfqs: RFQSummary[];
  };
  alerts: AlertItem[];
  activities: ActivityFeedItem[];
}

export interface DashboardFilterState {
  dateRange: { start: string; end: string };
  department?: string;
  jobType?: JobType;
  location?: string;
  searchQuery?: string;
}
