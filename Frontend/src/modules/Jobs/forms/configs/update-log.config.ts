import type { FormConfig } from "@/components/forms/types";

export const updateLogConfig: FormConfig = {
  title: "Add Update",
  submitLabel: "Post Update",
  columns: 2,
  fields: [
    {
      name: "title",
      label: "Title",
      type: "text",
      placeholder: "Short Summary",
      className: "sm:col-span-2",
      validation: { required: true },
    },
    {
      name: "description",
      label: "Description",
      type: "textarea",
      rows: 4,
      className: "sm:col-span-2",
      validation: { required: true },
    },
    {
      name: "is_milestone",
      label: "Milestone",
      type: "switch",
      dependencies: ["is_milestone"],
    },
    {
      name: "is_completed",
      label: "Marks Completed",
      type: "switch",
      dependencies: ["is_completed"],
    },
    {
      name: "is_external",
      label: "Visible to Client",
      type: "switch",
      dependencies: ["is_external"],
    },
  ],
};
