// src/features/jobs/forms/configs/air.config.ts

import type { FormConfig, FormFieldConfig } from "@/components/forms/types";
import { commonJobFields } from "./common-fields";

const jobTypeField: FormFieldConfig = {
  name: "job_type",
  type: "hidden",
  defaultValue: "air",
  label: "",
};

export const airJobConfig: FormConfig = {
  layout:"horizontal",
  columns: 2,
  title: "New Air Clearing Job",

  description:
    "Create an air clearing job and capture airway bill and flight information.",

  submitLabel: "Create Job",

  successMessage: "Air clearing job created successfully.",

  fields: [
    jobTypeField,

    ...commonJobFields,

    {
      name: "awb_number",
      label: "Air Waybill (AWB) Number",
      type: "text",
      placeholder: "Enter AWB Number",
      validation: {
        required: true,
      },
    },

    {
      name: "airline",
      label: "Airline",
      type: "text",
      placeholder: "Enter airline name",
      validation: {
        required: true,
      },
    },

    {
      name: "flight_number",
      label: "Flight Number",
      type: "text",
      placeholder: "Enter flight number",
    },

    {
      name: "origin_airport",
      label: "Origin Airport",
      type: "text",
      placeholder: "Departure airport",
      validation: {
        required: true,
      },
    },

    {
      name: "destination_airport",
      label: "Destination Airport",
      type: "text",
      placeholder: "Arrival airport",
      validation: {
        required: true,
      },
    },

    {
      name: "pre_alert",
      label: "Pre-Alert Received",
      type: "switch",
      dependencies: ["pre_alert"],
      
    },

    {
      name: "pre_alert_date",
      label: "Pre-Alert Date",
      type: "date",
    },

    {
      name: "eta",
      label: "Estimated Time of Arrival (ETA)",
      type: "date",
    },

    {
      name: "ata",
      label: "Actual Time of Arrival (ATA)",
      type: "date",
    },

    {
      name: "weight",
      label: "Cargo Weight (KG)",
      type: "number",
      placeholder: "0.000",
      validation: {
        min: 0,
      },
    },

    {
      name: "pieces",
      label: "Number of Pieces",
      type: "number",
      placeholder: "0",
      validation: {
        min: 1,
      },
    },
  ],
};
