import { Input } from "@/components/ui/input";

import type { FieldComponentProps } from "../types";
const HTML_INPUT_TYPES = new Set([
  "text",
  "email",
  "password",
  "number",
  "url",
]);
export function TextField({ field, register }: FieldComponentProps) {
  const inputType = HTML_INPUT_TYPES.has(field.type) ? field.type : "text";
  return (
    <Input
      type={inputType}
      placeholder={field.placeholder}
      disabled={field.disabled}
      readOnly={field.readOnly}
      {...register(field.name, {
        valueAsNumber: field.type === "number" || field.type === "currency",
      })}
    />
  );
}
