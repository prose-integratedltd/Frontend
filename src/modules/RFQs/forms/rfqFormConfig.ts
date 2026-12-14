import { format } from "date-fns";
import type { FormConfig } from "@/components/forms/types";
import { clientField } from "@/modules/Jobs/forms/configs/common-fields";

export function transformRFQFormData(data: unknown): unknown {
  if (typeof data !== "object" || data === null || Array.isArray(data)) {
    return data;
  }

  const transformed = { ...(data as Record<string, unknown>) };
  for (const field of ["deadline", "expected_delivery_date"]) {
    const value = transformed[field];
    if (value instanceof Date && !Number.isNaN(value.getTime())) {
      transformed[field] = format(value, "yyyy-MM-dd");
    }
  }

  return transformed;
}

export function createRFQFormConfig(): FormConfig {
  return {
    title: "RFQ details",
    description: "Capture the core details for a quote request.",
    columns: 2,
    submitLabel: "Create RFQ",
    successMessage: "RFQ created successfully.",
    errorMessage: "Unable to save RFQ right now.",
    fields: [
      {
        ...clientField,
        label: "Client",
        validation: {},
      },
      {
        name: "title",
        label: "Title",
        type: "text",
        placeholder: "Enter a short title",
        validation: { required: true },
      },
      {
        name: "job_type",
        label: "Job type",
        type: "select",
        defaultValue: "sea",
        validation: { required: true },
        options: [
          { label: "Sea Clearing", value: "sea" },
          { label: "Air Clearing", value: "air" },
          { label: "Transport", value: "transport" },
          { label: "Packing and Moving", value: "packing" },
          { label: "Car Hire", value: "car" },
        ],
      },
      {
        name: "status",
        label: "Status",
        type: "select",
        defaultValue: "draft",
        validation: { required: true },
        options: [
          { label: "Draft", value: "draft" },
          { label: "Submitted", value: "submitted" },
          { label: "Under Review", value: "under_review" },
          { label: "Awarded", value: "awarded" },
          { label: "Rejected", value: "rejected" },
          { label: "Withdrawn", value: "withdrawn" },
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
          { label: "Urgent", value: "urgent" },
        ],
      },
      {
        name: "deadline",
        label: "Deadline",
        type: "date",
        validation: { required: true },
      },
      {
        name: "quoted_amount",
        label: "Quoted amount",
        type: "currency",
        placeholder: "0.00",
        validation: { required: true },
      },
      {
        name: "currency",
        label: "Currency",
        type: "select",
        defaultValue: "NGN",
        options: [
          { label: "Nigerian Naira", value: "NGN" },
          { label: "US Dollar", value: "USD" },
          { label: "Euro", value: "EUR" },
          { label: "British Pound", value: "GBP" },
        ],
      },
      {
        name: "description",
        label: "Description",
        type: "textarea",
        placeholder: "Describe the request",
        validation: { required: true },
        rows: 4,
      },
      {
        name: "payment_terms",
        label: "Payment terms",
        type: "textarea",
        rows: 3,
      },
      {
        name: "delivery_terms",
        label: "Delivery terms",
        type: "textarea",
        rows: 3,
      },
      {
        name: "warranty_terms",
        label: "Warranty terms",
        type: "textarea",
        rows: 3,
      },
      {
        name: "validity_period",
        label: "Validity period (days)",
        type: "number",
        defaultValue: 30,
        validation: { min: 1 },
      },
      {
        name: "notes",
        label: "Notes",
        type: "textarea",
        rows: 3,
      },
      {
        name: "internal_notes",
        label: "Internal notes",
        type: "textarea",
        rows: 3,
      },
    ],
  };
}
