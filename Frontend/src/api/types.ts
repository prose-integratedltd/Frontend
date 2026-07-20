// src/features/clients/types.ts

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