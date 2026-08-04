import { API } from "@/api";
import type { PaginatedResponse } from "@/api/types";
import type {
  RFQ,
  RFQListParams,
  RFQCreatePayload,
  RFQSummaryResponse,
} from "../types";

export const rfqApi = {
  list: async (params: RFQListParams = {}): Promise<PaginatedResponse<RFQ>> => {
    const { data } = await API.get("/rfqs/", { params });
    return data;
  },

  get: async (id: number): Promise<RFQ> => {
    const { data } = await API.get(`/rfqs/${id}/`);
    return data;
  },

  create: async (payload: RFQCreatePayload): Promise<RFQ> => {
    const { data } = await API.post("/rfqs/", payload);
    return data;
  },

  update: async (id: number, payload: Partial<RFQ>): Promise<RFQ> => {
    const { data } = await API.patch(`/rfqs/${id}/`, payload);
    return data;
  },

  delete: async (id: number): Promise<void> => {
    await API.delete(`/rfqs/${id}/`);
  },

  summary: async (params: Record<string, unknown> = {}): Promise<RFQSummaryResponse> => {
    const { data } = await API.get("/rfqs/summary/", { params });
    return data;
  },
};
