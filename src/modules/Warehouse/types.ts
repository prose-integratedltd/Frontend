export interface WarehouseRecord {
  id: number;
  name: string;
  code: string;
  address: string;
  time_zone: string;
  is_main: boolean;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface WarehouseLocation {
  id: number;
  warehouse: number;
  name: string;
  location_type: number | null;
  barcode: string | null;
  is_active: boolean;
}

export interface FloorPlanZone {
  id: number;
  name: string;
  code: string;
  zone_type: { id: number; name: string; colour: string } | null;
  location: number | null;
  svg_x: number;
  svg_y: number;
  svg_width: number;
  svg_height: number;
  svg_rx: number;
  temperature_min: string | null;
  temperature_max: string | null;
  max_capacity_units: number | null;
  occupancy_percent: number;
  status_colour: string;
  active_alerts: { severity: string; title: string; message: string }[];
  notes: string;
  is_active: boolean;
}

export interface WarehouseFloorPlan {
  id: number;
  warehouse: number;
  warehouse_name: string;
  warehouse_code: string;
  name: string;
  floor_number: number;
  canvas_width: number;
  canvas_height: number;
  scale_factor: string;
  zones: FloorPlanZone[];
}

export interface ZoneType {
  id: number;
  name: string;
  code: string;
  colour: string;
  requires_temperature_control: boolean;
  is_restricted: boolean;
}

export interface FloorPlanDesignPayload {
  name: string;
  floor_number: number;
  canvas_width: number;
  canvas_height: number;
  scale_factor: string;
  zones: Array<{
    id?: number;
    name: string;
    code: string;
    zone_type: number | null;
    location: number | null;
    svg_x: number;
    svg_y: number;
    svg_width: number;
    svg_height: number;
    svg_rx: number;
    temperature_min: string | null;
    temperature_max: string | null;
    max_capacity_units: number | null;
    notes: string;
    is_active: boolean;
    sort_order: number;
  }>;
}

export interface WarehouseStats {
  total_locations: number;
  occupied_locations: number;
  empty_locations: number;
  utilization_pct: number;
  total_skus: number;
  total_units: number;
  total_batches: number;
  daily_inbound: number;
  daily_outbound: number;
  pending_inbound: number;
  pending_outbound: number;
}

export interface ResourcePage<T> {
  count: number;
  results: T[];
}

export type WarehouseSection =
  | "locations"
  | "location-types"
  | "products"
  | "inventory"
  | "batches"
  | "inbound"
  | "outbound"
  | "picking"
  | "movements"
  | "categories"
  | "transport"
  | "receiving-lines"
  | "order-lines";

export type WarehousePayload = Record<string, string | number | boolean | null>;

export interface WarehouseResource {
  id: number;
  [key: string]: unknown;
}
