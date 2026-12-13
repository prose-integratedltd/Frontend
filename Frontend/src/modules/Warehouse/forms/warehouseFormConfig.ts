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
        name: "code",
        label: "Warehouse code",
        type: "text",
        placeholder: "WH-001",
        validation: { required: true },
      },
      {
        name: "address",
        label: "Physical address",
        type: "textarea",
        placeholder: "Street address, city, region",
        validation: { required: true },
      },
      {
        name: "time_zone",
        label: "Time zone",
        type: "text",
        placeholder: "Africa/Lagos",
        defaultValue: "UTC",
        validation: { required: true },
      },
    ],
  };
}
