import { API } from "@/api";
import type {
  ResourcePage,
  WarehouseFloorPlan,
  FloorPlanDesignPayload,
  WarehousePayload,
  WarehouseRecord,
  WarehouseResource,
  WarehouseSection,
  WarehouseStats,
  ZoneType,
} from "../types";

const resourcePaths: Record<WarehouseSection, string> = {
  locations: "/warehouse-locations/",
  "location-types": "/location-types/",
  products: "/warehouse-products/",
  inventory: "/inventory/",
  batches: "/warehouse-batches/",
  inbound: "/inbound-shipments/",
  outbound: "/outbound-orders/",
  picking: "/picking-tasks/",
  movements: "/movement-logs/",
  categories: "/warehouse-categories/",
  transport: "/transport-companies/",
  "receiving-lines": "/shipment-line-items/",
  "order-lines": "/order-line-items/",
};

function normalizePage<T>(data: unknown): ResourcePage<T> {
  if (Array.isArray(data)) {
    return { count: data.length, results: data as T[] };
  }
  if (data && typeof data === "object" && "results" in data) {
    const page = data as { count?: number; results?: T[] };
    const results = Array.isArray(page.results) ? page.results : [];
    return { count: page.count ?? results.length, results };
  }
  throw new Error("The warehouse API returned an unexpected list response.");
}

export const warehouseApi = {
  listWarehouses: async (): Promise<ResourcePage<WarehouseRecord>> => {
    const { data } = await API.get("/warehouses/", {
      params: { page_size: 100, ordering: "-is_main,name" },
    });
    return normalizePage<WarehouseRecord>(data);
  },

  getWarehouse: async (id: string | number): Promise<WarehouseRecord> => {
    const { data } = await API.get(`/warehouses/${id}/`);
    return data;
  },

  createWarehouse: async (
    payload: Partial<WarehouseRecord>,
  ): Promise<WarehouseRecord> => {
    const { data } = await API.post("/warehouses/", payload);
    return data;
  },

  updateWarehouse: async (
    id: string | number,
    payload: Partial<WarehouseRecord>,
  ): Promise<WarehouseRecord> => {
    const { data } = await API.patch(`/warehouses/${id}/`, payload);
    return data;
  },

  deleteWarehouse: async (id: string | number): Promise<void> => {
    await API.delete(`/warehouses/${id}/`);
  },

  listResource: async <T>(
    section: WarehouseSection,
    params: Record<string, string | number | boolean> = {},
  ): Promise<ResourcePage<T>> => {
    const { data } = await API.get(resourcePaths[section], {
      params: { page_size: 100, ...params },
    });
    return normalizePage<T>(data);
  },

  createResource: async (
    section: WarehouseSection,
    payload: WarehousePayload,
  ): Promise<WarehouseResource> => {
    const { data } = await API.post(resourcePaths[section], payload);
    return data;
  },

  getResource: async (
    section: WarehouseSection,
    id: string | number,
  ): Promise<WarehouseResource> => {
    const { data } = await API.get(`${resourcePaths[section]}${id}/`);
    return data;
  },

  updateResource: async (
    section: WarehouseSection,
    id: number,
    payload: WarehousePayload,
  ): Promise<WarehouseResource> => {
    const { data } = await API.patch(`${resourcePaths[section]}${id}/`, payload);
    return data;
  },

  deleteResource: async (
    section: WarehouseSection,
    id: number,
  ): Promise<void> => {
    await API.delete(`${resourcePaths[section]}${id}/`);
  },

  getFloorPlan: async (
    warehouseId: string | number,
  ): Promise<WarehouseFloorPlan> => {
    const { data } = await API.get(`/warehouse/${warehouseId}/floor-plan/`);
    return data;
  },

  createFloorPlan: async (
    warehouseId: string | number,
    payload: FloorPlanDesignPayload,
  ): Promise<WarehouseFloorPlan> => {
    const { data } = await API.post(
      `/warehouse/${warehouseId}/floor-plan/`,
      payload,
    );
    return data;
  },

  updateFloorPlan: async (
    warehouseId: string | number,
    payload: FloorPlanDesignPayload,
  ): Promise<WarehouseFloorPlan> => {
    const { data } = await API.patch(
      `/warehouse/${warehouseId}/floor-plan/`,
      payload,
    );
    return data;
  },

  listZoneTypes: async (): Promise<ZoneType[]> => {
    const { data } = await API.get("/warehouse/zone-types/");
    if (!Array.isArray(data)) {
      throw new Error("The warehouse API returned invalid zone types.");
    }
    return data;
  },

  getStats: async (warehouseId: string | number): Promise<WarehouseStats> => {
    const { data } = await API.get(`/warehouse/${warehouseId}/stats/`);
    return data;
  },
};