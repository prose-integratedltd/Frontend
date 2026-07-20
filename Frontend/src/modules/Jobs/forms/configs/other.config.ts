// src/features/jobs/forms/configs/other.config.ts

import type { FormConfig, FormFieldConfig } from "@/components/forms/types";
import { commonJobFields } from "./common-fields";

const jobTypeField: FormFieldConfig = {
  name: "job_type",
  type: "hidden",
  defaultValue: "others",
  label: "",
};

export const otherJobConfig: FormConfig = {
  title: "New Custom Job",

  description:
    "Create a custom logistics job that does not fit into the predefined job categories.",

  submitLabel: "Create Job",

  successMessage: "Custom job created successfully.",

  fields: [
    jobTypeField,

    ...commonJobFields,

    {
      name: "service_name",
      label: "Service Name",
      type: "text",
      placeholder: "e.g. Customs Consultation, Escort Service",
      validation: {
        required: true,
      },
    },

    {
      name: "service_date",
      label: "Service Date",
      type: "datetime",
    },

    {
      name: "location",
      label: "Service Location",
      type: "textarea",
      rows: 3,
      placeholder: "Where will this service be carried out?",
    },

    {
      name: "contact_person",
      label: "Contact Person",
      type: "text",
      placeholder: "Client contact name",
    },

    {
      name: "contact_phone",
      label: "Contact Phone",
      type: "phone",
      placeholder: "Client contact phone number",
    },

    {
      name: "special_requirements",
      label: "Special Requirements",
      type: "textarea",
      rows: 5,
      placeholder:
        "Describe the work to be done, special requirements, equipment needed, expected deliverables, or any other relevant information.",
    },
  ],
};
