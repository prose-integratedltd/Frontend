import { API } from "@/api";
import type { PaginatedResponse } from "@/api/types";
import type { Client, ClientSummaryResponse } from "../types";

export interface ClientFilters {
  search?: string;
  page?: number;
  page_size?: number;
}

export const clientApi = {
  list: async (params?: ClientFilters) => {
    const { data } = await API.get<PaginatedResponse<Client>>("/clients/", {
      params,
    });

    return data;
  },

  summary: async (): Promise<ClientSummaryResponse> => {
    const { data } = await API.get<ClientSummaryResponse>("/clients/summary/");
    return data;
  },

  options: async () => {
    const { data } = await API.get<PaginatedResponse<Client>>("/clients/");

    return data.results.map((client) => ({
      label: client.client_name,
      value: client.id,
    }));
  },

  retrieve: async (id: number | string) => {
    const { data } = await API.get<Client>(`/clients/${id}/`);

    return data;
  },

  create: async (payload: Partial<Client>) => {
    const { data } = await API.post<Client>("/clients/", payload);

    return data;
  },

  update: async (id: number | string, payload: Partial<Client>) => {
    const { data } = await API.put<Client>(`/clients/${id}/`, payload);

    return data;
  },

  partialUpdate: async (id: number | string, payload: Partial<Client>) => {
    const { data } = await API.patch<Client>(`/clients/${id}/`, payload);

    return data;
  },

  delete: async (id: number | string) => {
    await API.delete(`/clients/${id}/`);
  },
};
