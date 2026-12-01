import type { FormConfig } from "@/components/forms/types";

export function createTodoFormConfig(): FormConfig {
  return {
    title: "Add a task",
    description: "Add a task to your selected day.",
    columns: 1,
    submitLabel: "Add task",
    successMessage: "Task added successfully.",
    errorMessage: "Unable to add this task.",
    fields: [
      {
        name: "title",
        label: "Task",
        type: "text",
        placeholder: "Add a new task...",
        validation: {
          required: true,
          maxLength: 255,
          message: "Enter a task title up to 255 characters.",
        },
      },
    ],
  };
}
