
import type { FormConfig } from "@/components/forms/types";

export const locationConfig: FormConfig = {
  title: "Add Delivery Location",
  submitLabel: "Add Location",
  columns: 2,

  fields: [
    {
      name: "address",
      label: "Address",
      type: "places",
      placeholder: "Search for an address...",
      className: "sm:col-span-2",
      validation: { required: true },
    },
    { name: "city", label: "City", type: "text", readOnly: true },
    { name: "state", label: "State", type: "text", readOnly: true },
    { name: "latitude", label: "latitude", type: "hidden" },
    { name: "longitude", label: "longitude", type: "hidden" },
    { name: "contact_name", label: "Contact Name", type: "text", placeholder: "Optional" },
    { name: "contact_phone", label: "Contact Phone", type: "phone" },
    {
      name: "is_primary",
      label: "Primary Location",
      type: "switch",
      defaultValue: false,
      dependencies: ["is_primary"],
      className: "sm:col-span-2",
    },
  ],
};