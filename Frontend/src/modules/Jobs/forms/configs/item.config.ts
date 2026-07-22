// src/features/jobs/forms/configs/item.config.ts
import type { FormConfig } from "@/components/forms/types";

export const itemConfig: FormConfig = {
  title: "Add Item",
  submitLabel: "Add",
  columns: 2,

  fields: [
    {
      name: "description",
      label: "Description",
      type: "text",
      placeholder: "Item description",
      className: "sm:col-span-2",
      validation: { required: true },
    },
    {
      name: "qty",
      label: "Quantity",
      type: "number",
      placeholder: "1",
      defaultValue: 1,
      validation: { required: true, min: 0.001 },
    },
    {
      name: "unit",
      label: "Unit",
      type: "text",
      placeholder: "pcs, ctn, kg...",
    },
    {
      name: "weight_kg",
      label: "Weight (KG)",
      type: "number",
      placeholder: "0.000",
      validation: { min: 0 },
    },
    {
      name: "notes",
      label: "Notes",
      type: "textarea",
      rows: 2,
      className: "sm:col-span-2",
    },
  ],
};