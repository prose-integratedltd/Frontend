// DateField.tsx
import { Controller } from "react-hook-form";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

import type { FieldComponentProps } from "../types";

export function DateField({ field, control }: FieldComponentProps) {
  return (
    <Controller
      control={control}
      name={field.name}
      render={({ field: controller }) => (
        <Popover>
          <PopoverTrigger asChild>
            <Button
              type="button"
              variant="outline"
              disabled={field.disabled}
              className={cn("w-full justify-start text-left font-normal", !controller.value && "text-muted-foreground")}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {controller.value ? format(controller.value, "PPP") : field.placeholder ?? "Pick a date"}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0">
            <Calendar mode="single" selected={controller.value} onSelect={controller.onChange} />
          </PopoverContent>
        </Popover>
      )}
    />
  );
}