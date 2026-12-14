import { API } from "@/api";
import type { DeliveryLocation, DeliveryLocationCreatePayload } from "../types";

export const deliveryLocationApi = {
  list: async (jobId: number | string): Promise<DeliveryLocation[]> => {
    const { data } = await API.get(`/jobs/${jobId}/delivery-locations/`);
    return data.results ?? data;
  },

  create: async (
    jobId: number | string,
    payload: DeliveryLocationCreatePayload,
  ): Promise<DeliveryLocation> => {
    const { data } = await API.post(
      `/jobs/${jobId}/delivery-locations/`,
      payload,
    );
    return data;
  },

  update: async (
    jobId: number | string,
    locationId: number,
    payload: Partial<DeliveryLocationCreatePayload>,
  ): Promise<DeliveryLocation> => {
    const { data } = await API.patch(
      `/jobs/${jobId}/delivery-locations/${locationId}/`,
      payload,
    );
    return data;
  },

  delete: async (jobId: number | string, locationId: number): Promise<void> => {
    await API.delete(`/jobs/${jobId}/delivery-locations/${locationId}/`);
  },
};
