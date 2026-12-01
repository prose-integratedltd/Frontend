import { useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useFormContext, useWatch } from "react-hook-form";

import { Label } from "@/components/ui/label";
import type { FieldOption, FormFieldConfig } from "./types";

import {
  CheckboxField,
  DateField,
  DateTimeField,
  FileField,
  HiddenField,
  InvoiceField,
  MultiSelectField,
  PhoneField,
  PlacesAutocompleteField,
  SelectField,
  SwitchField,
  TextAreaField,
  TextField,
} from "./field-components";

interface Props {
  field: FormFieldConfig;
  layout?: "vertical" | "horizontal" | "inline";
}

const EMPTY_DEPS: readonly string[] = [];
const EMPTY_VALUES: Record<string, unknown> = {};

const FIELD_COMPONENTS = {
  text: TextField,
  invoice: InvoiceField,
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
  places: PlacesAutocompleteField,
} as const;

const SELF_LABELED = new Set(["checkbox", "switch"]);

export function FormFieldRenderer({ field }: Props) {
  const queryClient = useQueryClient();
  const {
    control,
    register,
    formState: { errors },
  } = useFormContext();

  const depNames = field.dependencies ?? EMPTY_DEPS;

  const depValues = useWatch({
    control,
    name: depNames,
  });

  const values = useMemo(() => {
    if (!depNames.length) return EMPTY_VALUES;
    return depNames.reduce<Record<string, unknown>>((acc, name, i) => {
      acc[name] = depValues[i];
      return acc;
    }, {});
  }, [depNames, depValues]);

  const [options, setOptions] = useState<FieldOption[]>(field.options ?? []);
  const [loadingOptions, setLoadingOptions] = useState(false);

  const Component =
    FIELD_COMPONENTS[field.type as keyof typeof FIELD_COMPONENTS] ?? TextField;
  const resolvedField = {
    ...field,
    disabled:
      typeof field.disabled === "function"
        ? field.disabled(values)
        : field.disabled,
  };

  const visible = useMemo(() => {
    if (field.type === "hidden") return true;
    if (field.hidden) return false;
    return field.showWhen ? field.showWhen(values as never) : true;
  }, [field, values]);

  useEffect(() => {
    if (!field.optionsLoader) return;
    let cancelled = false;
    (async () => {
      setLoadingOptions(true);
      try {
        const opts = await field.optionsLoader!(values as never, queryClient);
        if (!cancelled) setOptions(opts);
      } finally {
        if (!cancelled) setLoadingOptions(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [field.optionsLoader, values, queryClient]);

  if (!visible) return null;

  const input = (
    <Component
      field={resolvedField}
      control={control}
      register={register}
      options={options}
      loadingOptions={loadingOptions}
      emptyOptionsMessage={
        typeof field.emptyOptionsMessage === "function"
          ? field.emptyOptionsMessage(values)
          : field.emptyOptionsMessage
      }
    />
  );

  if (field.type === "hidden") return input;

  const error = errors[field.name]?.message as string | undefined;

  if (SELF_LABELED.has(field.type)) {
    return (
      <div className={field.className}>
        {input}
        {error ? (
          <p className="text-xs text-destructive mt-1">{error}</p>
        ) : field.helperText ? (
          <p className="text-xs text-muted-foreground mt-1">
            {field.helperText}
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <div className={`space-y-1.5 ${field.className ?? ""}`}>
      <Label htmlFor={field.name}>
        {field.label}
        {field.validation?.required && (
          <span className="text-destructive ml-0.5">*</span>
        )}
      </Label>
      {input}
      {error ? (
        <p className="text-xs text-destructive mt-1">{error}</p>
      ) : field.helperText ? (
        <p className="text-xs text-muted-foreground mt-1">{field.helperText}</p>
      ) : null}
    </div>
  );
}
