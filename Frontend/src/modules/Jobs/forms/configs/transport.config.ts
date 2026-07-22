// src/features/jobs/forms/configs/transport.config.ts

import type { FormConfig, FormFieldConfig } from "@/components/forms/types";
import { commonJobFields } from "./common-fields";

const jobTypeField: FormFieldConfig = {
  name: "job_type",
  type: "hidden",
  defaultValue: "transport",
  label: "",
};

export const transportJobConfig: FormConfig = {
  title: "New Transportation Job",
  columns:3,

  description: "Create a transportation job and capture delivery details.",

  submitLabel: "Create Job",

  successMessage: "Transportation job created successfully.",

  fields: [
    jobTypeField,

    ...commonJobFields,

    {
      name: "pickup_location",
      label: "Pickup Location",
      type: "textarea",
      placeholder: "Enter pickup address",
      rows: 3,
      validation: {
        required: true,
      },
    },

    {
      name: "delivery_location",
      label: "Delivery Location",
      type: "textarea",
      placeholder: "Enter delivery address",
      rows: 3,
      validation: {
        required: true,
      },
    },

    {
      name: "pickup_date",
      label: "Pickup Date",
      type: "datetime",
      validation: {
        required: true,
      },
    },

    {
      name: "delivery_date",
      label: "Delivery Date",
      type: "datetime",
      validation: {
        required: true,
      },
    },

    {
      name: "vehicle_type",
      label: "Vehicle Type",
      type: "select",
      placeholder: "Select vehicle",

      validation: {
        required: true,
      },

      options: [
        {
          label: "Motorcycle",
          value: "motorcycle",
        },
        {
          label: "Mini Van",
          value: "mini_van",
        },
        {
          label: "Van",
          value: "van",
        },
        {
          label: "Pickup Truck",
          value: "pickup",
        },
        {
          label: "3 Ton Truck",
          value: "3_ton",
        },
        {
          label: "5 Ton Truck",
          value: "5_ton",
        },
        {
          label: "10 Ton Truck",
          value: "10_ton",
        },
        {
          label: "Flatbed",
          value: "flatbed",
        },
        {
          label: "Lowbed",
          value: "lowbed",
        },
        {
          label: "Container Truck",
          value: "container",
        },
        {
          label: "Tanker",
          value: "tanker",
        },
        {
          label: "Other",
          value: "other",
        },
      ],
    },

    {
      name: "driver_name",
      label: "Driver Name",
      type: "text",
      placeholder: "Driver's full name",
    },

    {
      name: "driver_phone",
      label: "Driver Phone",
      type: "phone",
      placeholder: "Driver's phone number",
    },

    {
      name: "arrival_date",
      label: "Arrival Date",
      type: "datetime",
    },

    {
      name: "distance_km",
      label: "Distance (KM)",
      type: "number",
      placeholder: "0.00",
      validation: {
        min: 0,
      },
    },

    {
      name: "ton",
      label: "Cargo Weight (Tonnes)",
      type: "number",
      placeholder: "0.00",
      validation: {
        min: 0,
      },
    },
  ],
};
