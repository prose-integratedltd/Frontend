import type { FormConfig } from "@/components/forms/types";
import { clientApi } from "@/modules/Clients/api";
import { jobApi } from "@/modules/Jobs/api";

const invoiceStatusOptions = [
  { label: "Draft", value: "draft" },
  { label: "Submitted", value: "submitted" },
  { label: "Paid", value: "paid" },
  { label: "Cancelled", value: "cancelled" },
  { label: "Overdue", value: "overdue" },
  { label: "Critical Overdue", value: "critical_overdue" },
] as const;

const invoiceCurrencyOptions = [
  { label: "NGN", value: "NGN" },
  { label: "USD", value: "USD" },
  { label: "EUR", value: "EUR" },
  { label: "GBP", value: "GBP" },
] as const;

export function createInvoiceFormConfig(): FormConfig {
  return {
    title: "Create Invoice",
    description: "Capture the core invoice information for a client or job.",
    columns: 2,
    submitLabel: "Create invoice",
    successMessage: "Invoice created successfully.",
    errorMessage: "Unable to create invoice right now.",
    fields: [
      {
        name: "client",
        label: "Client",
        type: "select",
        placeholder: "Select client",
        validation: { required: true },
        optionsLoader: async (_, queryClient) => {
          const data = await queryClient.fetchQuery({
            queryKey: ["clients", "options"],
            queryFn: clientApi.options,
            staleTime: 1000 * 60 * 10,
          });

          return data;
        },
      },
      {
        name: "po_number",
        label: "PO Number",
        type: "text",
        placeholder: "Purchase order number",
      },
      {
        name: "description",
        label: "Description",
        type: "textarea",
        placeholder: "Add invoice items or a short description",
        rows: 4,
        validation: { required: true },
      },
      {
        name: "status",
        label: "Status",
        type: "select",
        defaultValue: "draft",
        validation: { required: true },
        options: invoiceStatusOptions.map((option) => ({
          label: option.label,
          value: option.value,
        })),
      },
      {
        name: "amount",
        label: "Amount",
        type: "number",
        placeholder: "0.00",
        step: 0.01,
        defaultValue: 0,
        validation: { min: 0 },
        helperText:
          "Optional - will be calculated from invoice line items when present.",
      },
      {
        name: "currency",
        label: "Currency",
        type: "select",
        defaultValue: "NGN",
        validation: { required: true },
        options: invoiceCurrencyOptions.map((option) => ({
          label: option.label,
          value: option.value,
        })),
      },
      {
        name: "due_date",
        label: "Due Date",
        type: "date",
        placeholder: "Select due date",
      },
      {
        name: "job",
        type: "select",
        label: "Job",
        placeholder: "Jobs without invoices for the selected client",
        emptyOptionsMessage: (values) =>
          values.client
            ? "No uninvoiced Job for the Selected Client."
            : undefined,
        disabled: (values) => !values.client,
        dependencies: ["client"],

        optionsLoader: async (values, queryClient) => {
          if (!values.client) return [];

          const clientId = Number(values.client);

          const data = await queryClient.fetchQuery({
            queryKey: ["jobs", "options", clientId],
            queryFn: () =>
              jobApi.options({
                client: clientId,
                invoice_isnull: true,
              }),
          });

          return data;
        },
    
      },
      {
        name: "job_type",
        label: "Job Type",
        type: "text",
        placeholder: "Optional related job type",
      },
    ],
  };
}
