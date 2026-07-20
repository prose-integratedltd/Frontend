import { Controller } from "react-hook-form";

import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

import type { FieldComponentProps } from "../types";

export function CheckboxField({
  field,
  control,
}: FieldComponentProps) {
  return (
    <Controller
      control={control}
      name={field.name}
      render={({ field: controller }) => (
        <div className="flex items-center space-x-2">
          <Checkbox
            id={field.name}
            checked={!!controller.value}
            onCheckedChange={controller.onChange}
            disabled={field.disabled}
          />

          <Label htmlFor={field.name}>
            {field.label}
          </Label>
        </div>
      )}
    />
  );
}