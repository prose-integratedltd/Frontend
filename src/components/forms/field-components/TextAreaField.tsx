import { Textarea } from "@/components/ui/textarea";

import type { FieldComponentProps } from "../types";

export function TextAreaField({
  field,
  register,
}: FieldComponentProps) {
  return (
    <Textarea
      rows={field.rows ?? 4}
      placeholder={field.placeholder}
      disabled={field.disabled}
      {...register(field.name)}
    />
  );
}