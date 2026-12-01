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
  columns: 3,

  description: "Create a transportation job and capture delivery details.",

  submitLabel: "Create Job",

  successMessage: "Transportation job created successfully.",

  fields: [
    jobTypeField,

    ...commonJobFields,

    {
      name: "pickup_location",
      label: "Pickup Location",
      type: "places",
      placeholder: "Search for a pickup address...",
      placeFieldNames: {
        city: "pickup_city",
        state: "pickup_state",
        latitude: "pickup_latitude",
        longitude: "pickup_longitude",
      },
      validation: {
        required: true,
      },
    },

    {
      name: "delivery_location",
      label: "Delivery Location",
      type: "places",
      placeholder: "Search for a delivery address...",
      placeFieldNames: {
        city: "delivery_city",
        state: "delivery_state",
        latitude: "delivery_latitude",
        longitude: "delivery_longitude",
      },
      validation: {
        required: true,
      },
    },
    ...[
      "pickup_city",
      "pickup_state",
      "pickup_latitude",
      "pickup_longitude",
      "delivery_city",
      "delivery_state",
      "delivery_latitude",
      "delivery_longitude",
    ].map((name) => ({
      name,
      label: "",
      type: "hidden" as const,
    })),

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
