import type { FormConfig } from "@/components/forms/types";

export function createAssetFormConfig(): FormConfig {
  return {
    title: "Asset Details",
    description: "Enter operational and purchase details for this asset.",
    columns: 2,
    submitLabel: "Create asset",
    successMessage: "Asset created successfully.",
    errorMessage: "Unable to save asset right now.",
    fields: [
      {
        name: "asset_id",
        label: "Asset Code / ID",
        type: "text",
        placeholder: "e.g. AST-00102",
        validation: { required: true },
      },
      {
        name: "name",
        label: "Asset Name",
        type: "text",
        placeholder: "e.g. MacBook Pro 16",
        validation: { required: true },
      },
      {
        name: "category",
        label: "Category",
        placeholder:"Select category",
        type: "select",
        options: [
          { label: "Computer Equipment", value: "Computer Equipment" },
          { label: "Furniture", value: "Furniture" },
          { label: "Vehicles", value: "Vehicles" },
          { label: "Office Supplies", value: "Office Supplies" },
          { label: "Tools & Equipment", value: "Tools & Equipment" },
          { label: "Electronics", value: "Electronics" },
        ],
      },
      {
        name: "asset_type",
        label: "Asset Type",
        placeholder:"Select type",
        type: "select",
        defaultValue: "OFFICE_ITEM",
        validation: { required: true },
        options: [
          { label: "Movable Asset", value: "MOVABLE" },
          { label: "Non-Movable Asset", value: "NON_MOVABLE" },
          { label: "Office Item", value: "OFFICE_ITEM" },
        ],
      },
      {
        name: "purchase_date",
        label: "Purchase Date",
        type: "date",
        validation: { required: true },
      },
      {
        name: "purchase_cost",
        label: "Purchase Cost",
        type: "number",
        placeholder: "0.00",
        validation: { required: true, min: 0.01 },
      },
      {
        name: "supplier",
        label: "Supplier",
        type: "text",
        placeholder: "Vendor / Supplier name",
      },
      {
        name: "warranty_expiry",
        label: "Warranty Expiry Date",
        type: "date",
      },
      {
        name: "status",
        label: "Status",
        type: "select",
        placeholder:"Select status",
        defaultValue: "AVAILABLE",
        validation: { required: true },
        options: [
          { label: "Available", value: "AVAILABLE" },
          { label: "Assigned", value: "ASSIGNED" },
          { label: "In Repair", value: "IN_REPAIR" },
          { label: "Retired", value: "RETIRED" },
          { label: "Lost", value: "LOST" },
        ],
      },
      {
        name: "condition",
        label: "Condition",
        placeholder: "Select condition",
        searchable: true,
        type: "select",
        defaultValue: "GOOD",
        validation: { required: true },
        options: [
          { label: "Excellent", value: "EXCELLENT" },
          { label: "Good", value: "GOOD" },
          { label: "Fair", value: "FAIR" },
          { label: "Poor", value: "POOR" },
          { label: "Needs Repair", value: "NEEDS_REPAIR" },
          { label: "Retired", value: "RETIRED" },
        ],
      },
      {
        name: "description",
        label: "Description",
        type: "textarea",
        placeholder: "Brief technical description or specifications",
      },
      {
        name: "notes",
        label: "Notes",
        type: "textarea",
        placeholder: "Additional internal notes",
      },
    ],
  };
}

export function editAssetFormConfig(): FormConfig {
  return {
    ...createAssetFormConfig(),
    title: "Edit Asset Details",
    description: "Update the status, condition, or information of this asset.",
    submitLabel: "Save changes",
    successMessage: "Asset updated successfully.",
  };
}