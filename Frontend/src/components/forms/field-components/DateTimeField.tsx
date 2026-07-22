// DateTimeField.tsx
import { Controller } from "react-hook-form";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

import type { FieldComponentProps } from "../types";

export function DateTimeField({ field, control }: FieldComponentProps) {
  return (
    <Controller
      control={control}
      name={field.name}
      render={({ field: controller }) => {
        const current: Date | undefined = controller.value ? new Date(controller.value) : undefined;

        const setDate = (date: Date | undefined) => {
          if (!date) return controller.onChange(null);
          const merged = current ? new Date(date) : date;
          if (current) merged.setHours(current.getHours(), current.getMinutes());
          controller.onChange(merged.toISOString());
        };

        const setTime = (timeStr: string) => {
          const [h, m] = timeStr.split(":").map(Number);
          const base = current ?? new Date();
          base.setHours(h, m);
          controller.onChange(base.toISOString());
        };

        return (
          <div className="flex gap-2">
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  disabled={field.disabled}
                  className={cn("flex-1 justify-start text-left font-normal", !current && "text-muted-foreground")}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {current ? format(current, "PPP") : field.placeholder ?? "Pick a date"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar mode="single" selected={current} onSelect={setDate} />
              </PopoverContent>
            </Popover>

            <Input
              type="time"
              disabled={field.disabled || !current}
              value={current ? format(current, "HH:mm") : ""}
              onChange={(e) => setTime(e.target.value)}
              className="w-28"
            />
          </div>
        );
      }}
    />
  );
}