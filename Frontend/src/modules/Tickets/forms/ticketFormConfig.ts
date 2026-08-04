import type { FormConfig } from "@/components/forms/types";

export function createTicketFormConfig(): FormConfig {
  return {
    title: "Ticket details",
    description: "Capture the core details for a ticket.",
    columns: 2,
    submitLabel: "Save ticket",
    successMessage: "Ticket saved successfully.",
    errorMessage: "Unable to save ticket right now.",
    fields: [
      {
        name: "subject",
        label: "Subject",
        type: "text",
        placeholder: "Ticket subject",
        validation: { required: true },
      },
      {
        name: "status",
        label: "Status",
        type: "select",
        defaultValue: "open",
        validation: { required: true },
        options: [
          { label: "Open", value: "open" },
          { label: "Closed", value: "closed" },
        ],
      },
      {
        name: "priority",
        label: "Priority",
        type: "select",
        defaultValue: "medium",
        validation: { required: true },
        options: [
          { label: "Low", value: "low" },
          { label: "Medium", value: "medium" },
          { label: "High", value: "high" },
        ],
      },
    ],
  };
}
