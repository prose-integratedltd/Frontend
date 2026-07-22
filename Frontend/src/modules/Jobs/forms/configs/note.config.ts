import type { FormConfig } from "@/components/forms/types";
export const noteConfig: FormConfig = {
  submitLabel: "Post Note",
  fields: [
    {
      name: "comment",
      label: "Note",
      type: "textarea",
      rows: 3,
      placeholder: "Add a note...",
      validation: { required: true },
    },
  ],
};
