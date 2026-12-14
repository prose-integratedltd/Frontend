import { Controller } from "react-hook-form";

import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

import type { FieldComponentProps } from "../types";

export function SwitchField({
  field,
  control,
}: FieldComponentProps) {
  return (
    <Controller
      control={control}
      name={field.name}
      render={({ field: controller }) => (
        <div className="flex items-center space-x-2">
          <Switch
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