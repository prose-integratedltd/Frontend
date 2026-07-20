import { Controller } from "react-hook-form";

import { MultiSelect } from "@/components/ui/multi-select";

import type { FieldComponentProps } from "../types";

export function MultiSelectField({
    field,
    control,
    options = [],
}: FieldComponentProps) {
    return (
        <Controller
            control={control}
            name={field.name}
            render={({ field: controller }) => (
                <MultiSelect
                    value={controller.value ?? []}
                    onChange={controller.onChange}
                    options={options}
                    placeholder={field.placeholder}
                    searchable={field.searchable}
                    maxSelected={field.maxSelected}
                    disabled={field.disabled}
                />
            )}
        />
    );
}