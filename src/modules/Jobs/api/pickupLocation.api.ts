import { API } from "@/api";
import type {
  PickupLocation,
  PickupLocationCreatePayload,
} from "../types";

export const pickupLocationApi = {
  list: async (jobId: number | string): Promise<PickupLocation[]> => {
    const { data } = await API.get(`/jobs/${jobId}/pickup-locations/`);
    return data.results ?? data;
  },

  create: async (
    jobId: number | string,
    payload: PickupLocationCreatePayload,
  ): Promise<PickupLocation> => {
    const { data } = await API.post(
      `/jobs/${jobId}/pickup-locations/`,
      payload,
    );
    return data;
  },
};
