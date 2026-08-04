import type { FormConfig } from "@/components/forms/types";

export function createTaskFormConfig(): FormConfig {
  return {
    title: "Task details",
    description: "Capture the core details for a task.",
    columns: 2,
    submitLabel: "Save task",
    successMessage: "Task saved successfully.",
    errorMessage: "Unable to save task right now.",
    fields: [
      {
        name: "title",
        label: "Title",
        type: "text",
        placeholder: "Task title",
        validation: { required: true },
      },
      {
        name: "status",
        label: "Status",
        type: "select",
        defaultValue: "pending",
        validation: { required: true },
        options: [
          { label: "Pending", value: "pending" },
          { label: "In progress", value: "in_progress" },
          { label: "Completed", value: "completed" },
        ],
      },
      {
        name: "description",
        label: "Description",
        type: "textarea",
        placeholder: "Describe the task",
        rows: 4,
      },
    ],
  };
}
