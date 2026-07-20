// src/components/forms/FormFieldRenderer.tsx

import { useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useFormContext, useWatch } from "react-hook-form";

import type { FieldOption, FormFieldConfig } from "./types";

import {
  CheckboxField,
  DateField,
  DateTimeField,
  FileField,
  HiddenField,
  MultiSelectField,
  PhoneField,
  SelectField,
  SwitchField,
  TextAreaField,
  TextField,
} from "./field-components";

interface Props {
  field: FormFieldConfig;
  layout?: "vertical" | "horizontal" | "inline";
}

const FIELD_COMPONENTS = {
  text: TextField,
  email: TextField,
  password: TextField,
  number: TextField,
  url: TextField,
  currency: TextField,

  phone: PhoneField,

  textarea: TextAreaField,

  select: SelectField,
  multiselect: MultiSelectField,

  checkbox: CheckboxField,
  switch: SwitchField,

  date: DateField,
  datetime: DateTimeField,

  file: FileField,
  image: FileField,

  hidden: HiddenField,
} as const;

export function FormFieldRenderer({ field }: Props) {
  const queryClient = useQueryClient();

  const { control, register } = useFormContext();

  /**
   * Watches the entire form.
   * Used for:
   *  - conditional visibility
   *  - async option loaders
   */
  const values = useWatch({
    control,
  });

  const [options, setOptions] = useState<FieldOption[]>(field.options ?? []);

  const [loadingOptions, setLoadingOptions] = useState(false);

  /**
   * Hidden fields don't render at all except
   * the hidden input itself.
   */
  const Component =
    FIELD_COMPONENTS[field.type as keyof typeof FIELD_COMPONENTS] ?? TextField;

  /**
   * Conditional visibility
   */
  const visible = useMemo(() => {
    if (field.type === "hidden") return true;

    if (field.hidden) return false;

    if (field.showWhen) {
      return field.showWhen(values);
    }

    return true;
  }, [field, values]);

  /**
   * Async option loading
   */
  useEffect(() => {
    if (!field.optionsLoader) return;

    let cancelled = false;

    async function loadOptions() {
      try {
        setLoadingOptions(true);

        const opts = await field.optionsLoader!(values, queryClient);

        if (!cancelled) {
          setOptions(opts);
        }
      } finally {
        if (!cancelled) {
          setLoadingOptions(false);
        }
      }
    }

    loadOptions();

    return () => {
      cancelled = true;
    };
  }, [field.optionsLoader, values, queryClient]);

  if (!visible) {
    return null;
  }

  /**
   * Hidden fields shouldn't be wrapped
   * in FormItem/FormLabel.
   */
  if (field.type === "hidden") {
    return (
      <Component
        field={field}
        control={control}
        register={register}
        options={options}
        loadingOptions={loadingOptions}
      />
    );
  }

//   const isBoolean = field.type === "checkbox" || field.type === "switch";

return (
  <Component
    field={field}
    control={control}
    register={register}
    options={options}
    loadingOptions={loadingOptions}
  />
);
}
