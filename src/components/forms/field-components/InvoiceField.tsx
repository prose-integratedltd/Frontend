import { useEffect, useState } from "react";
import { Controller } from "react-hook-form";
import type { ControllerRenderProps } from "react-hook-form";

import { invoiceApi } from "@/modules/Invoices/api";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverAnchor,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import type { FieldComponentProps } from "../types";

export function InvoiceField({ field, control }: FieldComponentProps) {
  return (
    <Controller
      control={control}
      name={field.name}
      render={({ field: controller }) => (
        <InvoiceFieldInput field={field} controller={controller} />
      )}
    />
  );
}

interface InvoiceFieldInputProps {
  field: FieldComponentProps["field"];
  controller: ControllerRenderProps<any, string>;
}

function InvoiceFieldInput({ field, controller }: InvoiceFieldInputProps) {
  const [text, setText] = useState(
    typeof controller.value === "string" ? controller.value : "",
  );
  const [suggestions, setSuggestions] = useState<
    Awaited<ReturnType<typeof invoiceApi.list>>["results"]
  >([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (typeof controller.value === "string" && controller.value !== text) {
      setText(controller.value);
    }
  }, [controller.value, text]);

  useEffect(() => {
    const query = text.trim();
    if (!query) {
      setSuggestions([]);
      setOpen(false);
      return;
    }

    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const response = await invoiceApi.list({ search: query, page_size: 10 });
        if (!cancelled) {
          setSuggestions(response.results);
          setOpen(true);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 250);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [text]);

  const handleTextChange = (value: string) => {
    setText(value);
    controller.onChange(null);
    field.onValueChange?.(null);
  };

  const selectInvoice = (invoiceNumber: string) => {
    setText(invoiceNumber);
    controller.onChange(invoiceNumber);
    field.onValueChange?.(invoiceNumber);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverAnchor asChild>
        <Input
          ref={controller.ref}
          value={text}
          placeholder={field.placeholder}
          disabled={
            typeof field.disabled === "boolean" ? field.disabled : undefined
          }
          onChange={(event) => handleTextChange(event.target.value)}
          onBlur={controller.onBlur}
          autoComplete="off"
        />
      </PopoverAnchor>
      <PopoverContent
        className="w-[--radix-popover-trigger-width] p-1"
        align="start"
        onOpenAutoFocus={(event) => event.preventDefault()}
      >
        {loading ? (
          <p className="px-3 py-2 text-sm text-muted-foreground">
            Searching invoices...
          </p>
        ) : suggestions.length === 0 ? (
          <p className="px-3 py-2 text-sm text-muted-foreground">
            No matching invoices
          </p>
        ) : (
          <div className="flex flex-col">
            {suggestions.map((invoice) => (
              <Button
                key={invoice.invoice_number}
                type="button"
                variant="ghost"
                className="justify-start"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => selectInvoice(invoice.invoice_number)}
              >
                {invoice.invoice_number}
              </Button>
            ))}
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}