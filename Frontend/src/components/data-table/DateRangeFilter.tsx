// src/components/data-table/DateRangeFilter.tsx
import * as React from "react";
import { format, parseISO } from "date-fns";
import { Calendar as CalendarIcon, X } from "lucide-react";
import type { DateRange } from "react-day-picker";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface DateRangeFilterProps {
  /**
   * Expect raw string primitives to comply with generic TableFilters
   */
  fromDate?: string;
  toDate?: string;
  onChange: (range: { from: string | undefined; to: string | undefined } | undefined) => void;
  className?: string;
}

export function DateRangeFilter({ fromDate, toDate, onChange, className }: DateRangeFilterProps) {
  // Convert generic string primitives back to Date objects for the UI calendar wrapper
  const dateRangeValue = React.useMemo<DateRange | undefined>(() => {
    if (!fromDate) return undefined;
    return {
      from: parseISO(fromDate),
      to: toDate ? parseISO(toDate) : undefined,
    };
  }, [fromDate, toDate]);

  const handleSelect = (range: DateRange | undefined) => {
    if (!range) {
      onChange(undefined);
      return;
    }

    // Format to standard ISO string primitives (keeps Django & TypeScript happy)
    onChange({
      from: range.from ? range.from.toISOString() : undefined,
      to: range.to ? range.to.toISOString() : undefined,
    });
  };

  return (
    <div className={cn("grid gap-2", className)}>
      <Popover>
        <div className="flex items-center gap-1">
          <PopoverTrigger asChild>
            <Button
              id="date"
              variant="outline"
              size="sm"
              className={cn(
                "h-9 justify-start text-left font-normal w-[240px] md:w-[280px]",
                !dateRangeValue && "text-muted-foreground"
              )}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {dateRangeValue?.from ? (
                dateRangeValue.to ? (
                  <>
                    {format(dateRangeValue.from, "LLL dd, yyyy")} -{" "}
                    {format(dateRangeValue.to, "LLL dd, yyyy")}
                  </>
                ) : (
                  format(dateRangeValue.from, "LLL dd, yyyy")
                )
              ) : (
                <span>Filter by date</span>
              )}
            </Button>
          </PopoverTrigger>
          
          {fromDate && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onChange(undefined)}
              className="h-9 w-9 p-0"
              title="Clear date filter"
            >
              <X className="h-4 w-4 text-muted-foreground" />
            </Button>
          )}
        </div>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            initialFocus
            mode="range"
            defaultMonth={dateRangeValue?.from}
            selected={dateRangeValue}
            onSelect={handleSelect}
            numberOfMonths={2}
          />
        </PopoverContent>
      </Popover>
    </div>
  );
}