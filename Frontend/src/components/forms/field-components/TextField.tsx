import { Input } from "@/components/ui/input";

import type { FieldComponentProps } from "../types";

export function TextField({
    field,
    register,
}: FieldComponentProps) {
    return (
        <Input
            type={field.type}
            placeholder={field.placeholder}
            disabled={field.disabled}
            {...register(field.name, {
                valueAsNumber:
                    field.type === "number" ||
                    field.type === "currency",
            })}
        />
    );
}