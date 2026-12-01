import type { FormConfig } from "@/components/forms/types";

export function createTicketFormConfig(): FormConfig {
  return {
    title: "Ticket details",
    description: "Capture the title, category, and support details for a ticket.",
    columns: 2,
    submitLabel: "Create ticket",
    successMessage: "Ticket created successfully.",
    errorMessage: "Unable to save ticket right now.",
    fields: [
      {
        name: "title",
        label: "Title",
        type: "text",
        placeholder: "Ticket title",
        validation: { required: true },
      },
      {
        name: "description",
        label: "Description",
        type: "textarea",
        placeholder: "Describe the issue or request",
        validation: { required: true },
        className: "sm:col-span-2",
      },
      {
        name: "category",
        label: "Category",
        type: "select",
        defaultValue: "general",
        validation: { required: true },
        options: [
          { label: "Technical Support", value: "technical" },
          { label: "Billing", value: "billing" },
          { label: "General Inquiry", value: "general" },
          { label: "Complaint", value: "complaint" },
          { label: "Feature Request", value: "feature_request" },
          { label: "Bug Report", value: "bug_report" },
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
          { label: "Critical", value: "critical" },
        ],
      },
      {
        name: "due_date",
        label: "Due date",
        type: "datetime",
      },
    ],
  };
}

export function editTicketFormConfig(): FormConfig {
  const config = createTicketFormConfig();
  return {
    ...config,
    title: "Ticket details",
    description: "Review and update the details for this ticket.",
    submitLabel: "Save changes",
    successMessage: "Ticket updated successfully.",
    fields: [
      ...config.fields,
      {
        name: "status",
        label: "Status",
        type: "select",
        defaultValue: "open",
        validation: { required: true },
        options: [
          { label: "Open", value: "open" },
          { label: "In Progress", value: "in_progress" },
          { label: "Pending", value: "pending" },
          { label: "Resolved", value: "resolved" },
          { label: "Closed", value: "closed" },
          { label: "Reopened", value: "reopened" },
        ],
      },
      {
        name: "department",
        label: "Department",
        type: "text",
        placeholder: "Department code",
      },
      {
        name: "resolution_notes",
        label: "Resolution notes",
        type: "textarea",
        placeholder: "Record the resolution or next steps",
        className: "sm:col-span-2",
      },
    ],
  };
}
