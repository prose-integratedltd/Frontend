import api from "./main";

import type { Client } from "./types";

export interface ClientFilters {
  search?: string;
  page?: number;
  page_size?: number;
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export const clientApi = {
  list: async (params?: ClientFilters) => {
    const { data } = await api.get<PaginatedResponse<Client>>("/clients/", {
      params,
    });

    return data;
  },

  options: async () => {
    const { data } = await api.get<PaginatedResponse<Client>>("/clients/");

    return data.results.map((client) => ({
      label: client.client_name,
      value: client.id,
    }));
  },

  retrieve: async (id: number | string) => {
    const { data } = await api.get<Client>(`/clients/${id}/`);

    return data;
  },

  create: async (payload: Partial<Client>) => {
    const { data } = await api.post<Client>("/clients/", payload);

    return data;
  },

  update: async (id: number | string, payload: Partial<Client>) => {
    const { data } = await api.put<Client>(`/clients/${id}/`, payload);

    return data;
  },

  partialUpdate: async (id: number | string, payload: Partial<Client>) => {
    const { data } = await api.patch<Client>(`/clients/${id}/`, payload);

    return data;
  },

  delete: async (id: number | string) => {
    await api.delete(`/clients/${id}/`);
  },
};
