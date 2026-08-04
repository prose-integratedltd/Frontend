import type { FormConfig } from "@/components/forms/types";

export function createWarehouseFormConfig(): FormConfig {
  return {
    title: "Warehouse details",
    description: "Capture the information for a warehouse.",
    columns: 2,
    submitLabel: "Save warehouse",
    successMessage: "Warehouse saved successfully.",
    errorMessage: "Unable to save warehouse right now.",
    fields: [
      {
        name: "name",
        label: "Name",
        type: "text",
        placeholder: "Warehouse name",
        validation: { required: true },
      },
      {
        name: "location",
        label: "Location",
        type: "text",
        placeholder: "Warehouse location",
      },
      {
        name: "status",
        label: "Status",
        type: "select",
        defaultValue: "active",
        validation: { required: true },
        options: [
          { label: "Active", value: "active" },
          { label: "Inactive", value: "inactive" },
        ],
      },
    ],
  };
}
