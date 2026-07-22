// src/features/jobs/forms/configs/car-hire.config.ts

import type { FormConfig, FormFieldConfig } from "@/components/forms/types";
import { commonJobFields } from "./common-fields";

const jobTypeField: FormFieldConfig = {
  name: "job_type",
  type: "hidden",
  defaultValue: "car_hire",
  label: "",
};

export const carHireJobConfig: FormConfig = {
  title: "New Car Hire Job",
  columns: 2,

  description: "Create a car hire request and capture trip information.",

  submitLabel: "Create Job",

  successMessage: "Car hire job created successfully.",

  fields: [
    jobTypeField,

    ...commonJobFields,

    {
      name: "pickup_location",
      label: "Pickup Location",
      type: "textarea",
      rows: 3,
      placeholder: "Pickup address",
      validation: {
        required: true,
      },
    },

    {
      name: "dropoff_location",
      label: "Drop-off Location",
      type: "textarea",
      rows: 3,
      placeholder: "Destination address",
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
          label: "Sedan",
          value: "sedan",
        },
        {
          label: "SUV",
          value: "suv",
        },
        {
          label: "Pickup",
          value: "pickup",
        },
        {
          label: "Bus",
          value: "bus",
        },
        {
          label: "Luxury",
          value: "luxury",
        },
        {
          label: "Van",
          value: "van",
        },
        {
          label: "Truck",
          value: "truck",
        },
        {
          label: "Other",
          value: "other",
        },
      ],
    },

    {
      name: "round_trip",
      label: "Round Trip",
      type: "switch",
      dependencies: ["round_trp"],
      showWhen: (values) => values.round_trip === true,
    },

    {
      name: "trip_start_date",
      label: "Trip Start",
      type: "datetime",
      validation: {
        required: true,
      },
    },

    {
      name: "trip_end_date",
      label: "Trip End",
      type: "datetime",
      showWhen: (values) => values.round_trip === true,
    },

    {
      name: "driver_name",
      label: "Assigned Driver",
      type: "text",
      placeholder: "Driver name (optional)",
    },

    {
      name: "daily_rate",
      label: "Daily Rate",
      type: "currency",
      placeholder: "0.00",
      validation: {
        min: 0,
      },
    },

    {
      name: "total_days",
      label: "Total Days",
      type: "number",
      placeholder: "1",
      validation: {
        min: 1,
      },
    },
  ],
};
