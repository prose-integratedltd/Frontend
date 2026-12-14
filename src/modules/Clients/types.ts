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

export interface ClientSummaryResponse {
  clients: {
    total: number;
    active: number;
    inactive: number;
  };
  jobs: {
    total: number;
    active: number;
  } | null;
  invoices: {
    total: number;
    pending: number;
    overdue: number;
    value_by_currency: Array<{
      currency: string;
      count: number;
      total: number;
    }>;
  } | null;
  recent_clients: Array<{
    id: number;
    client_name: string;
    client_email: string;
    is_active: boolean;
    created_at: string;
  }>;
}

export interface Client {
  id: number;

  client_name: string;

  client_address: string | null;

  client_email: string;

  is_active: boolean;

  requires_vat: boolean;

  created_at: string;

  updated_at: string;

  created_by: number | null;
}
export interface CreateClientPayload {
  client_name: string;

  client_email: string;

  client_address?: string;

  is_active?: boolean;

  requires_vat?: boolean;
}

export type UpdateClientPayload = Partial<CreateClientPayload>;

export interface ClientOption {
  label: string;
  value: number;
}
