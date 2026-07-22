import { DOCUMENT_TYPES } from "@/api/types";
import type { FormConfig } from "@/components/forms/types";

export const jobDocumentConfig: FormConfig = {
  title: "Upload Document",
  submitLabel: "Upload",

  fields: [
    {
      name: "file",
      label: "File",
      type: "file",
      validation: { required: true },
    },
    {
      name: "document_type",
      label: "Document Type",
      type: "select",
      placeholder: "Select type",
      validation: { required: true },
      options: DOCUMENT_TYPES.map((t) => ({ label: t.label, value: t.value })),
    },
    {
      name: "title",
      label: "Title",
      type: "text",
      placeholder: "Optional label for this document",
    },
    {
      name: "description",
      label: "Description",
      type: "textarea",
      rows: 3,
    },
  ],
};
