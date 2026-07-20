// src/features/jobs/forms/configs/sea.config.ts

import type { FormConfig, FormFieldConfig } from "@/components/forms/types";
import { commonJobFields } from "./common-fields";

const jobTypeField: FormFieldConfig = {
  name: "job_type",
  type: "hidden",
  defaultValue: "sea",
  label: "",
};

export const seaJobConfig: FormConfig = {
  title: "New Sea Clearing Job",

  description: "Create a sea clearing job and capture shipment information.",

  submitLabel: "Create Job",

  successMessage: "Sea clearing job created successfully.",

  fields: [
    jobTypeField,

    ...commonJobFields,

    {
      name: "bl_number",
      label: "Bill of Lading (BL) Number",
      type: "text",
      placeholder: "Enter BL Number",
      validation: {
        required: true,
      },
    },

    {
      name: "shipping_date",
      label: "Shipping Date",
      type: "date",
      validation: {
        required: true,
      },
    },

    {
      name: "container_number",
      label: "Container Number",
      type: "text",
      placeholder: "Container Number",
    },

    {
      name: "vessel_name",
      label: "Vessel Name",
      type: "text",
      placeholder: "Vessel Name",
    },

    {
      name: "port_of_loading",
      label: "Port of Loading",
      type: "text",
      placeholder: "Port of Loading",
      validation: {
        required: true,
      },
    },

    {
      name: "port_of_discharge",
      label: "Port of Discharge",
      type: "text",
      placeholder: "Port of Discharge",
      validation: {
        required: true,
      },
    },

    {
      name: "pre_alert",
      label: "Pre-Alert Received",
      type: "switch",
      defaultValue: false,
    },

    {
      name: "pre_alert_date",
      label: "Pre-Alert Date",
      type: "date",
      showWhen: (values) => values.pre_alert === true,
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
  ],
};
