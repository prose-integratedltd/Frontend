// src/features/jobs/forms/configs/packing.config.ts

import type { FormConfig, FormFieldConfig } from "@/components/forms/types";
import { commonJobFields } from "./common-fields";

const jobTypeField: FormFieldConfig = {
  name: "job_type",
  type: "hidden",
  defaultValue: "packing",
  label: "",
};

export const packingJobConfig: FormConfig = {
  title: "New Packing & Moving Job",

  description:
    "Create a packing and moving job with pickup, delivery, and handling instructions.",

  submitLabel: "Create Job",

  successMessage: "Packing & moving job created successfully.",
  columns:3,


  fields: [
    jobTypeField,

    ...commonJobFields,

    {
      name: "pickup_location",
      label: "Pickup Location",
      type: "textarea",
      rows: 3,
      placeholder: "Enter pickup address",
      validation: {
        required: true,
      },
    },

    {
      name: "delivery_location",
      label: "Delivery Location",
      type: "textarea",
      rows: 3,
      placeholder: "Enter delivery address",
      validation: {
        required: true,
      },
    },

    {
      name: "pickup_date",
      label: "Pickup Date & Time",
      type: "datetime",
      validation: {
        required: true,
      },
    },

    {
      name: "delivery_date",
      label: "Delivery Date & Time",
      type: "datetime",
      validation: {
        required: true,
      },
    },

    {
      name: "includes_fragile",
      label: "Contains Fragile Items",
      type: "switch",
      dependencies:["includes_fragile"]
    },

    {
      name: "special_instructions",
      label: "Special Instructions",
      type: "textarea",
      rows: 5,
      placeholder:
        "Describe packing requirements, fragile items, access restrictions, handling instructions, or any other special notes.",
      showWhen: (values) => values.includes_fragile === true,
    },
  ],
};
