import { Controller } from "react-hook-form";
import PhoneInput from "react-phone-number-input";

import type { FieldComponentProps } from "../types";

import { forwardRef } from "react";
import { Input } from "@/components/ui/input";

export const PhoneInputComponent = forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>((props, ref) => <Input ref={ref} {...props} />);

PhoneInputComponent.displayName = "PhoneInputComponent";


export function PhoneField({ field, control }: FieldComponentProps) {
  return (
    <Controller
      control={control}
      name={field.name}
      render={({ field: controller }) => (
        <PhoneInput
          international
          defaultCountry="NG"
          value={controller.value}
          onChange={controller.onChange}
          placeholder={field.placeholder ?? "Enter phone number"}
          disabled={field.disabled}
          inputComponent={PhoneInputComponent}
        />
      )}
    />
  );
}
