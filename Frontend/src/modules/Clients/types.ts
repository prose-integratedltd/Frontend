export interface ClientListItem {
  id: number;
  client_name: string;
  client_email: string;
  is_active: boolean;
  requires_vat: boolean;
  created_at: string;
  updated_at: string;
}

export interface ClientDetail extends ClientListItem {
  client_address: string | null;
  created_by: number | null;
}

export interface ClientSummaryMetrics {
  totalJobs: number;
  revenue: number;
  pendingInvoices: number;
  pendingJobs: number;
  lastJobDate: string | null;
  overdueInvoices: number;
}
