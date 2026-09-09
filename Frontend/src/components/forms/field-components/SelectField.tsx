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
import { Loader } from "lucide-react";
export function SelectField({
  field,
  control,
  options = [],
  loadingOptions = false,
  emptyOptionsMessage,
}: FieldComponentProps) {
  return (
    <div>
      <Controller
        control={control}
        name={field.name}
        render={({ field: controller }) => (
          <Select
            value={
              controller.value !== undefined && controller.value !== null
                ? String(controller.value)
                : ""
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
              {options.length > 0 && (
                <SelectGroup>
                  {options.map((option) => (
                    <SelectItem
                      key={String(option.value)}
                      value={String(option.value)}
                    >
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              )}
            </SelectContent>
          </Select>
        )}
      />
          {options.length === 0 && loadingOptions && <Loader />}
      {options.length === 0 && !loadingOptions && emptyOptionsMessage && (
        <p className="mt-1 text-xs text-yellow-500">
          {emptyOptionsMessage}
        </p>
      )}
    </div>
  );
}
