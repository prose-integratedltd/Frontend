import { API } from "@/api";
import type { PaginatedResponse } from "@/api/types";
import type {
  RFQ,
  RFQListParams,
  RFQCreatePayload,
  RFQSummaryResponse,
} from "../types";
import type { JobDetail } from "@/modules/Jobs/types";

type RFQLookup = number | string;

const rfqUrl = (lookup: RFQLookup) =>
  `/rfqs/${encodeURIComponent(String(lookup))}/`;

export const rfqApi = {
  list: async (params: RFQListParams = {}): Promise<PaginatedResponse<RFQ>> => {
    const { data } = await API.get("/rfqs/", { params });
    return data;
  },

  get: async (lookup: RFQLookup): Promise<RFQ> => {
    const { data } = await API.get(rfqUrl(lookup));
    return data;
  },

  create: async (payload: RFQCreatePayload): Promise<RFQ> => {
    const { data } = await API.post("/rfqs/", payload);
    return data;
  },

  update: async (
    lookup: RFQLookup,
    payload: Partial<RFQ>,
  ): Promise<RFQ> => {
    const { data } = await API.patch(rfqUrl(lookup), payload);
    return data;
  },

  uploadAttachment: async (
    lookup: RFQLookup,
    file: File,
  ): Promise<RFQ> => {
    const formData = new FormData();
    formData.append("attachment", file);
    const { data } = await API.patch(rfqUrl(lookup), formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return data;
  },

  deleteAttachment: async (lookup: RFQLookup): Promise<RFQ> => {
    const { data } = await API.patch(rfqUrl(lookup), { attachment: null });
    return data;
  },

  generateJob: async (lookup: RFQLookup): Promise<JobDetail> => {
    const { data } = await API.post(`${rfqUrl(lookup)}generate-job/`);
    return data;
  },

  linkJob: async (lookup: RFQLookup, jobId: string): Promise<RFQ> => {
    const { data } = await API.post(`${rfqUrl(lookup)}link-job/`, {
      job_id: jobId,
    });
    return data;
  },

  delete: async (lookup: RFQLookup): Promise<void> => {
    await API.delete(rfqUrl(lookup));
  },

  summary: async (params: Record<string, unknown> = {}): Promise<RFQSummaryResponse> => {
    const { data } = await API.get("/rfqs/summary/", { params });
    return data;
  },
};
