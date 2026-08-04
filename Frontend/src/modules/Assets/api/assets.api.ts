import { API } from "@/api";

import type { PaginatedResponse } from "@/api/types";

import type {
  Asset,
  AssetLocation,
  MaintenanceRecord,
  AssetListParams,
  AssetLocationListParams,
  MaintenanceRecordListParams,
  AssetListItem,
} from "@/modules/Assets/types";

export const assetApi = {
  list: async (
    params: AssetListParams = {}
  ): Promise<PaginatedResponse<AssetListItem>> => {
    const { data } = await API.get("/assets/", { params });
    return data;
  },

  get: async (id: string): Promise<Asset> => {
    const { data } = await API.get(`/assets/${id}/`);
    return data;
  },

  create: async (payload: Partial<Asset>): Promise<Asset> => {
    const { data } = await API.post("/assets/", payload);
    return data;
  },

  update: async (
    id: number,
    payload: Partial<Asset>
  ): Promise<Asset> => {
    const { data } = await API.patch(`/assets/${id}/`, payload);
    return data;
  },

  delete: async (id: number): Promise<void> => {
    await API.delete(`/assets/${id}/`);
  },
};

export const assetLocationApi = {
  list: async (
    params: AssetLocationListParams = {}
  ): Promise<PaginatedResponse<AssetLocation>> => {
    const { data } = await API.get("/asset-locations/", { params });
    return data;
  },

  get: async (id: number): Promise<AssetLocation> => {
    const { data } = await API.get(`/asset-locations/${id}/`);
    return data;
  },

  create: async (
    payload: Partial<AssetLocation>
  ): Promise<AssetLocation> => {
    const { data } = await API.post("/asset-locations/", payload);
    return data;
  },

  update: async (
    id: number,
    payload: Partial<AssetLocation>
  ): Promise<AssetLocation> => {
    const { data } = await API.patch(`/asset-locations/${id}/`, payload);
    return data;
  },

  delete: async (id: number): Promise<void> => {
    await API.delete(`/asset-locations/${id}/`);
  },
};

export const maintenanceApi = {
  list: async (
    params: MaintenanceRecordListParams = {}
  ): Promise<PaginatedResponse<MaintenanceRecord>> => {
    const { data } = await API.get("/maintenance-records/", { params });
    return data;
  },

  get: async (id: number): Promise<MaintenanceRecord> => {
    const { data } = await API.get(`/maintenance-records/${id}/`);
    return data;
  },

  create: async (
    payload: Partial<MaintenanceRecord>
  ): Promise<MaintenanceRecord> => {
    const { data } = await API.post("/maintenance-records/", payload);
    return data;
  },

  update: async (
    id: number,
    payload: Partial<MaintenanceRecord>
  ): Promise<MaintenanceRecord> => {
    const { data } = await API.patch(`/maintenance-records/${id}/`, payload);
    return data;
  },

  delete: async (id: number): Promise<void> => {
    await API.delete(`/maintenance-records/${id}/`);
  },
};



export const AssetsAPI = {
  // Assets
  getAssets: async (params?: Record<string, unknown>) => {
    const { data } = await API.get("/assets/", { params });
    return data;
  },
  getAsset: async (id: string | number) => {
    const { data } = await API.get(`/assets/${id}/`);
    return data;
  },
  createAsset: async (payload: Partial<Asset>) => {
    const { data } = await API.post("/assets/", payload);
    return data;
  },
  updateAsset: async (id: string | number, payload: Partial<Asset>) => {
    const { data } = await API.patch(`/assets/${id}/`, payload);
    return data;
  },
  deleteAsset: async (id: string | number) => {
    const { data } = await API.delete(`/assets/${id}/`);
    return data;
  },

  // Asset Locations
  getLocations: async () => {
    const { data } = await API.get("/assets/locations/");
    return data;
  },

  // Maintenance Records
  getMaintenanceRecords: async (params?: Record<string, unknown>) => {
    const { data } = await API.get("/assets/maintenance/", { params });
    return data;
  },
  // Summary
  getSummary: async (params?: Record<string, unknown>) => {
    const { data } = await API.get("/assets/summary/", { params });
    return data;
  },
};