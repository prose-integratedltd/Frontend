import { Controller } from "react-hook-form";

import {
    Select,
    SelectContent,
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
                    value={controller.value}
                    onValueChange={
                        controller.onChange
                    }
                >
                    <SelectTrigger>
                        <SelectValue
                            placeholder={
                                field.placeholder
                            }
                        />
                    </SelectTrigger>

                    <SelectContent>
                        {options.map((option) => (
                            <SelectItem
                                key={String(
                                    option.value
                                )}
                                value={String(
                                    option.value
                                )}
                            >
                                {option.label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            )}
        />
    );
}