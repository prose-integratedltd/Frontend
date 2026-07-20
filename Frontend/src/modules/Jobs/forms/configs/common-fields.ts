// src/features/jobs/forms/configs/common-fields.ts

import type { FormFieldConfig } from "@/components/forms/types";
import { clientApi } from "@/api";

export const clientField: FormFieldConfig = {
  name: "client",
  label: "Client",
  type: "select",
  placeholder: "Select client",

  validation: {
    required: true,
  },

  optionsLoader: async (_, queryClient) => {
    const data = await queryClient.fetchQuery({
      queryKey: ["clients", "options"],
      queryFn: clientApi.options,
      staleTime: 1000 * 60 * 10,
    });
    return data;
    // return data.results.map((client: any) => ({
    //   label: client.name,
    //   value: client.id,
    // }));
  },
};

export const poNumberField: FormFieldConfig = {
  name: "po_number",
  label: "PO Number",
  type: "text",
  placeholder: "Purchase Order Number",
};

export const invoiceField: FormFieldConfig = {
  name: "invoice_id",
  label: "Invoice Reference",
  type: "text",
  placeholder: "Invoice Number",
};

export const statusField: FormFieldConfig = {
  name: "status",
  label: "Status",
  type: "select",

  validation: {
    required: true,
  },

  defaultValue: "pending",

  options: [
    {
      label: "Pending",
      value: "pending",
    },
    {
      label: "In Progress",
      value: "in_progress",
    },
    {
      label: "On Hold",
      value: "on_hold",
    },
    {
      label: "Completed",
      value: "completed",
    },
    {
      label: "Cancelled",
      value: "cancelled",
    },
  ],
};

export const descriptionField: FormFieldConfig = {
  name: "description",
  label: "Description",
  type: "textarea",
  placeholder: "Additional information about this job...",
  rows: 5,
};

export const commonJobFields: FormFieldConfig[] = [
  clientField,
  poNumberField,
  invoiceField,
  statusField,
  descriptionField,
];
