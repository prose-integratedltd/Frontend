// src/features/jobs/forms/configs/letter-delivery.config.ts

import type { FormConfig, FormFieldConfig } from "@/components/forms/types";
import { commonJobFields } from "./common-fields";

const jobTypeField: FormFieldConfig = {
  name: "job_type",
  type: "hidden",
  defaultValue: "letter_delivery",
  label: "",
};

export const letterDeliveryJobConfig: FormConfig = {
  title: "New Letter Delivery Job",

  description: "Create a letter or document delivery job.",

  submitLabel: "Create Job",

  successMessage: "Letter delivery job created successfully.",

  fields: [
    jobTypeField,

    ...commonJobFields,

    {
      name: "pickup_location",
      label: "Pickup Location",
      type: "textarea",
      rows: 3,
      placeholder: "Where should the letter be picked up?",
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
      label: "Expected Delivery Date & Time",
      type: "datetime",
      validation: {
        required: true,
      },
    },

    {
      name: "recipient_name",
      label: "Recipient Name",
      type: "text",
      placeholder: "Recipient's full name",
      validation: {
        required: true,
      },
    },

    {
      name: "recipient_phone",
      label: "Recipient Phone",
      type: "phone",
      placeholder: "Recipient's phone number",
      validation: {
        required: true,
      },
    },

    {
      name: "courier",
      label: "Courier",
      type: "text",
      placeholder: "Assigned courier (optional)",
    },

    {
      name: "is_delivered",
      label: "Already Delivered",
      type: "switch",
      defaultValue: false,
    },
  ],
};
