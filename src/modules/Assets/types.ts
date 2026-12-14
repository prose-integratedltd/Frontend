import type { PaginatedParams } from "@/api/types";

export type Department =
  | "ADM"
  | "TRN"
  | "HR"
  | "IT"
  | "FIN"
  | "MKT"
  | "WRH"
  | "MDL"
  | "CC";

export type AssetType = "MOVABLE" | "NON_MOVABLE" | "OFFICE_ITEM";

export type AssetStatus =
  | "AVAILABLE"
  | "ASSIGNED"
  | "IN_REPAIR"
  | "RETIRED"
  | "LOST";

export type AssetCondition =
  | "EXCELLENT"
  | "GOOD"
  | "FAIR"
  | "POOR"
  | "NEEDS_REPAIR"
  | "RETIRED";

export type MaintenanceType =
  | "REPAIR"
  | "ROUTINE"
  | "INSPECTION"
  | "UPGRADE"
  | "REPLACEMENT";

export type MaintenanceStatus =
  | "SCHEDULED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED";

export type OperationLocation = "LGA" | "ABV" | "PHC" | "KAN";

export interface UserSummary {
  id: number;
  username: string;
  first_name?: string;
  last_name?: string;
  email?: string;
}

export interface AssetListItem {
  id: number;
  asset_id: string;
  name: string;
  description?: string | null;
  category?: string | null;
  asset_type: "MOVABLE" | "NON_MOVABLE" | "OFFICE_ITEM";

  // Purchase & Cost
  purchase_date: string;
  purchase_cost: string;
  supplier?: string | null;
  warranty_expiry?: string | null;

  // Status & Condition
  status: "AVAILABLE" | "ASSIGNED" | "IN_REPAIR" | "RETIRED" | "LOST";
  condition:
    | "EXCELLENT"
    | "GOOD"
    | "FAIR"
    | "POOR"
    | "NEEDS_REPAIR"
    | "RETIRED";

  // Location & Assignment
  location?: number | null;
  assigned_to?: UserSummary | null;

  assignment_date?: string | null;

  // Photo & Meta
  photo?: string | null;
  notes?: string | null;

  // DRF Computed Read-Only Fields
  is_under_warranty?: boolean;
  age_in_days?: number;
  total_maintenance_cost?: string;

  // Timestamps & Creators
  created_at: string;
  updated_at: string;
  created_by?: UserSummary | null;
}

export interface AssetListParams extends PaginatedParams {
  search?: string;
  ordering?: string;

  status?: AssetStatus;
  condition?: AssetCondition;
  asset_type?: AssetType;
  category?: string;

  assigned_to?: number;
  created_by?: number;
}

export interface AssetLocationListParams extends PaginatedParams {
  search?: string;
  ordering?: string;

  operation_location?: OperationLocation;
  department?: Department;
  created_by?: number;
}

export interface MaintenanceRecordListParams extends PaginatedParams {
  search?: string;
  ordering?: string;

  asset?: number;
  status?: MaintenanceStatus;
  maintenance_type?: MaintenanceType;
  performed_by?: string;
  created_by?: number;
}

// Types matching DRF Serializers
export interface AssetLocation {
  id: number;
  operation_location: "LGA" | "ABV" | "PHC" | "KAN";
  room_number?: string;
  department?:
    | "ADM"
    | "TRN"
    | "HR"
    | "IT"
    | "FIN"
    | "MKT"
    | "WRH"
    | "MDL"
    | "CC";
  description?: string;
  created_at: string;
  created_by?: number;
}

export interface Asset {
  id: number;
  asset_id: string;
  name: string;
  description?: string;
  category?: string;
  asset_type: "MOVABLE" | "NON_MOVABLE" | "OFFICE_ITEM";
  purchase_date: string;
  purchase_cost: string;
  supplier?: string;
  warranty_expiry?: string;
  status: "AVAILABLE" | "ASSIGNED" | "IN_REPAIR" | "RETIRED" | "LOST";
  condition:
    | "EXCELLENT"
    | "GOOD"
    | "FAIR"
    | "POOR"
    | "NEEDS_REPAIR"
    | "RETIRED";
  location?: number | AssetLocation;
  assigned_to?: UserSummary | null;
  assignment_date?: string;
  photo?: string;
  notes?: string;
  is_under_warranty?: boolean;
  age_in_days?: number;
  total_maintenance_cost?: string;
  created_at: string;
  updated_at: string;
  created_by?: number;
}

export interface MaintenanceRecord {
  id: number;
  asset: number;
  maintenance_type:
    | "REPAIR"
    | "ROUTINE"
    | "INSPECTION"
    | "UPGRADE"
    | "REPLACEMENT";
  status: "SCHEDULED" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";
  scheduled_date: string;
  completed_date?: string;
  description: string;
  work_performed?: string;
  parts_replaced?: string;
  cost: string;
  performed_by?: string;
  vendor?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
  created_by?: UserSummary;
}
