import { Controller } from "react-hook-form";

import type { FieldComponentProps } from "../types";
import { Calendar } from "@/components/ui/calendar";

export function DateField({ field, control }: FieldComponentProps) {
  return (
    <Controller
      control={control}
      name={field.name}
      render={({ field: controller }) => (
        <Calendar
          mode="single"
          selected={controller.value}
          onSelect={controller.onChange}
        />
      )}
    />
  );
}
