import { API } from "@/api";
import type { Item, ItemCreatedPayLoad } from "../types";

export const itemApi = {
  get: async (jobId: number | string, itemId: number): Promise<Item> => {
    const { data } = await API.get(`/jobs/${jobId}/items/${itemId}/`);
    return data;
  },
  list: async (jobId: number | string): Promise<Item[]> => {
    const { data } = await API.get(`/jobs/${jobId}/items/`);
    return data.results ?? data;
  },

  bulkCreate: async (
    jobId: number | string,
    items: ItemCreatedPayLoad[],
  ): Promise<Item[]> => {
    const { data } = await API.post(`/jobs/${jobId}/items/bulk/`, { items });
    return data;
  },

  update: async (
    jobId: number | string,
    itemId: number,
    payload: Partial<ItemCreatedPayLoad>,
  ): Promise<Item> => {
    const { data } = await API.patch(
      `/jobs/${jobId}/items/${itemId}/`,
      payload,
    );
    return data;
  },

  delete: async (jobId: number | string, itemId: number): Promise<void> => {
    await API.delete(`/jobs/${jobId}/items/${itemId}/`);
  },
};
