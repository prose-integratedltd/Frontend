import { Controller } from "react-hook-form";
import DatePicker from "react-datepicker";

import "react-datepicker/dist/react-datepicker.css";

import type { FieldComponentProps } from "../types";

export function DateTimeField({ field, control }: FieldComponentProps) {
  return (
    <Controller
      control={control}
      name={field.name}
      render={({ field: controller }) => (
        <DatePicker
          selected={controller.value ? new Date(controller.value) : null}
          onChange={(date) => controller.onChange(date?.toISOString() ?? null)}
          showTimeSelect
          dateFormat="MMM d, yyyy h:mm aa"
          placeholderText={field.placeholder}
          disabled={field.disabled}
          className="..."
        />
      )}
    />
  );
}
