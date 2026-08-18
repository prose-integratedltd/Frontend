import { Controller } from "react-hook-form";

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import type { FieldComponentProps } from "../types";
export function SelectField({
  field,
  control,
  options = [],
}: FieldComponentProps) {
  return (
    <Controller
      control={control}
      name={field.name}
      render={({ field: controller }) => (
        <Select
          value={
            controller.value !== undefined && controller.value !== null
              ? String(controller.value)
              : undefined
          }
          onValueChange={(val) => {
            const matched = options.find((o) => String(o.value) === val);
            controller.onChange(matched ? matched.value : val);
          }}
        >
          <SelectTrigger>
            <SelectValue placeholder={field.placeholder} />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {options.length === 0 && (
                <SelectItem value="__loading" disabled>
                  Loading...
                </SelectItem>
              )}
              {options.map((option) => (
                <SelectItem
                  key={String(option.value)}
                  value={String(option.value)}
                >
                  {option.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      )}
    />
  );
}
