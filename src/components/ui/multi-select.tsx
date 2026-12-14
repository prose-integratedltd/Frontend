// src/components/ui/multi-select.tsx

import * as React from "react";
import { Check, ChevronDown, X } from "lucide-react";

import { cn } from "@/lib/utils";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

export interface MultiSelectOption {
  label: string;
  value: string;
  disabled?: boolean;
}

interface MultiSelectProps {
  value: string[];
  onChange: (value: string[]) => void;

  options: MultiSelectOption[];

  placeholder?: string;

  searchPlaceholder?: string;

  emptyMessage?: string;

  disabled?: boolean;

  searchable?: boolean;

  maxSelected?: number;

  className?: string;
}

export function MultiSelect({
  value,
  onChange,
  options,

  placeholder = "Select options",
  searchPlaceholder = "Search...",
  emptyMessage = "No options found",

  disabled = false,
  searchable = true,
  maxSelected,

  className,
}: MultiSelectProps) {
  const [open, setOpen] = React.useState(false);

  const selected = React.useMemo(
    () => options.filter((o) => value.includes(o.value)),
    [options, value]
  );

  const toggleOption = (option: MultiSelectOption) => {
    if (option.disabled) return;

    if (value.includes(option.value)) {
      onChange(value.filter((v) => v !== option.value));
      return;
    }

    if (
      maxSelected &&
      value.length >= maxSelected
    ) {
      return;
    }

    onChange([...value, option.value]);
  };

  const removeOption = (
    option: MultiSelectOption
  ) => {
    onChange(value.filter((v) => v !== option.value));
  };

  const clear = () => {
    onChange([]);
  };

  return (
    <Popover
      open={open}
      onOpenChange={setOpen}
    >
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          disabled={disabled}
          className={cn(
            "min-h-10 w-full justify-between",
            className
          )}
        >
          <div className="flex flex-1 flex-wrap gap-1 overflow-hidden">
            {selected.length === 0 && (
              <span className="text-muted-foreground">
                {placeholder}
              </span>
            )}

            {selected.map((option) => (
              <Badge
                key={option.value}
                variant="secondary"
                className="gap-1"
              >
                {option.label}

                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    removeOption(option);
                  }}
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
          </div>

          <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-60" />
        </Button>
      </PopoverTrigger>

      <PopoverContent
        className="w-[--radix-popover-trigger-width] p-0"
        align="start"
      >
        <Command shouldFilter={searchable}>
          {searchable && (
            <CommandInput
              placeholder={searchPlaceholder}
            />
          )}

          <CommandList>
            <CommandEmpty>
              {emptyMessage}
            </CommandEmpty>

            <CommandGroup>
              {options.map((option) => {
                const checked = value.includes(
                  option.value
                );

                return (
                  <CommandItem
                    key={option.value}
                    value={option.label}
                    disabled={option.disabled}
                    onSelect={() =>
                      toggleOption(option)
                    }
                  >
                    <Check
                      className={cn(
                        "mr-2 h-4 w-4",
                        checked
                          ? "opacity-100"
                          : "opacity-0"
                      )}
                    />

                    {option.label}
                  </CommandItem>
                );
              })}
            </CommandGroup>

            {selected.length > 0 && (
              <div className="border-t p-2">
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full"
                  onClick={clear}
                >
                  Clear Selection
                </Button>
              </div>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}