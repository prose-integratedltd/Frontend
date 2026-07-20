// src/components/forms/field-components/HiddenField.tsx

import type { FieldComponentProps } from "../types";

export function HiddenField({
  field,
  register,
}: FieldComponentProps) {
  return (
    <input
      type="hidden"
      defaultValue={field.defaultValue}
      {...register(field.name)}
    />
  );
}