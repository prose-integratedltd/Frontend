export type JobType = 
  | 'SEA_CLEARING' 
  | 'AIR_CLEARING' 
  | 'TRANSPORT' 
  | 'PACKING_MOVING' 
  | 'CAR_HIRE' 
  | 'LETTER_DELIVERY';

export type JobStatus = 
  | 'PENDING' 
  | 'IN_PROGRESS' 
  | 'COMPLETED' 
  | 'CANCELLED';

export type SeverityLevel = 'INFO' | 'WARNING' | 'CRITICAL';

export interface GlobalDashboardFilters {
  date_from: string | null;
  date_to: string | null;
  department_id: number | null;
  client_id: number | null;
  job_type: JobType[] | null;
  assigned_to_id: number | null;
  status: JobStatus[] | null;
}

export interface ExecutiveSummaryData {
  total_jobs: number;
  open_jobs: number;
  completed_jobs: number;
  cancelled_jobs: number;
  jobs_today: number;
  jobs_this_month: number;
  avg_completion_time_hours: number;
  growth_percentage: number;
  sla_compliance_percentage: number;
  revenue_usd: number;
  outstanding_invoices_usd: number;
  warehouse_capacity_occupied_pct: number;
  fleet_utilization_pct: number;
  employees_active_count: number;
}

export interface PipelineStageData {
  stage: string;
  display_name: string;
  job_count: number;
  average_time_hours: number;
  delayed_jobs: number;
}

export interface SLAMetricsData {
  total_jobs_evaluated: number;
  sla_compliance_percentage: number;
  jobs_breached: number;
  jobs_approaching: number;
}

export interface HeatmapElementData {
  hour: number;
  day_of_week: number;
  job_count: number;
}

export interface DepartmentPerformanceData {
  department_id: number | null;
  total_jobs: number;
  completed_jobs: number;
  pending_jobs: number;
  avg_duration_hours: number | null;
}

export interface DeliveryLocationMapData {
  id: number;
  job_id: number;
  job_id_str: string;
  job_status: JobStatus;
  job_type: JobType;
  location_type: string;
  sequence_order: number;
  city: string;
  country: string;
  latitude: number | null;
  longitude: number | null;
  estimated_time: string | null;
  actual_time: string | null;
}

export interface UserSummaryData {
  id: number;
  username: string;
  full_name: string;
  email: string;
}

export interface OICJobTableData {
  id: number;
  job_id: string;
  job_type: JobType;
  status: JobStatus;
  client_id: number;
  invoice_id: number | null;
  department_id: number | null;
  rfq_id: number | null;
  category: string;
  po_number: string;
  created_at: string;
  updated_at: string;
  completed_at: string | null;
  assigned_to: UserSummaryData | null;
  created_by: UserSummaryData;
  document_count: number;
  media_count: number;
}

export interface SystemHealthData {
  api_gateway: string;
  database_postgresql: string;
  cache_redis: string;
  celery_workers: string;
  django_channels_websocket: string;
  s3_cloud_storage: string;
  background_workers_active: number;
  response_time_ms: number;
}

export interface EnvironmentalMetricsData {
  status: string;
  impact_level: SeverityLevel;
  conditions?: string;
  incident_report?: string;
  affected_routes_count?: number;
  average_delay_minutes?: number;
  temperature_celsius?: number;
  wind_speed_kmh?: number;
  active_bottlenecks?: number;
}

export interface AIInsightCardData {
  id: string;
  category: string;
  confidence_score: number;
  title: string;
  description: string;
}

export interface OICAlertData {
  id: string;
  severity: SeverityLevel;
  type: string;
  message: string;
  timestamp: string;
}

export interface WebSocketOperationUpdate {
  type: 'operation_update';
  event_type: 'JOB_CREATED' | 'JOB_UPDATED' | 'INVOICE_CREATED' | 'DOCUMENT_UPLOADED';
  timestamp: string;
  payload: Partial<OICJobTableData>;
}