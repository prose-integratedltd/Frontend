import type { FieldValues } from "react-hook-form";

import type { Control, UseFormRegister } from "react-hook-form";
import type { QueryClient } from "@tanstack/react-query";
import type { Accept } from "react-dropzone";

export interface FieldComponentProps {
  field: ResolvedFormFieldConfig;
  control: Control<FieldValues>;
  register: UseFormRegister<FieldValues>;
  options?: FieldOption[];
  loadingOptions?: boolean;
  emptyOptionsMessage?: string;
}

export type FieldType =
  | "text"
  | "number"
  | "email"
  | "textarea"
  | "select"
  | "multiselect"
  | "date"
  | "datetime"
  | "time"
  | "checkbox"
  | "switch"
  | "file"
  | "image"
  | "currency"
  | "phone"
  | "url"
  | "password"
  | "invoice"
  | "hidden"
  | "places"
  | "array";

export interface FieldOption<T = string | number> {
  value: T;
  label: string;
  disabled?: boolean;
}

export interface FieldValidation {
  required?: boolean;
  min?: number | string;
  max?: number | string;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;

  custom?: (value: unknown) => boolean | Promise<boolean>;

  message?: string;
}

export interface FormFieldConfig<TValues extends FieldValues = FieldValues> {
  name: keyof TValues & string;

  label: string;

  type: FieldType;

  placeholder?: string;

  helperText?: string;

  emptyOptionsMessage?: string | ((values: Record<string, unknown>) => string | undefined);

  validation?: FieldValidation;

  options?: FieldOption[];

  defaultValue?: boolean | string | number | readonly string[] | undefined;

  disabled?: boolean | ((values: Record<string, unknown>) => boolean);

  hidden?: boolean;

  className?: string;

  min?: number;

  max?: number;

  step?: number;

  accept?: Accept;

  multiple?: boolean;

  rows?: number;

  readOnly?: boolean;

  transform?: (value: unknown, values: TValues) => unknown;

  dependencies?: (keyof TValues & string)[];

  showWhen?: (values: TValues) => boolean;

  // optionsLoader?: (values: TValues) => Promise<FieldOption[]>;
  optionsLoader?: (
    values: TValues,
    queryClient: QueryClient,
  ) => Promise<FieldOption[]>;

  fields?: FormFieldConfig<TValues>[];

  placeFieldNames?: {
    city?: string;
    state?: string;
    latitude?: string;
    longitude?: string;
  };

  maxItems?: number;

  minItems?: number;
  searchable?: boolean;
  maxSelected?: number;

  onValueChange?: (value: unknown) => void;
}

export type ResolvedFormFieldConfig<TValues extends FieldValues = FieldValues> =
  Omit<FormFieldConfig<TValues>, "disabled"> & { disabled?: boolean };

export interface FormConfig<TValues extends FieldValues = FieldValues> {
  // id: string;

  title?: string;

  description?: string;

  fields: FormFieldConfig<TValues>[];

  submitLabel?: string;

  cancelLabel?: string;

  successMessage?: string;

  errorMessage?: string;

  layout?: "vertical" | "horizontal" | "inline";

  columns?: number | "auto";

  showValidation?: "onBlur" | "onChange" | "onSubmit";

  readonly?: boolean;

  onSuccess?: (data: TValues) => void;

  onError?: (errors: Record<string, string>) => void;
}
