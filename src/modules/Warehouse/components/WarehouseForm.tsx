import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { WarehouseRecord } from "../types";

export type WarehouseFormValues = Pick<
  WarehouseRecord,
  "name" | "code" | "address" | "time_zone" | "is_main" | "is_active"
>;

interface WarehouseFormProps {
  initialValues?: Partial<WarehouseFormValues>;
  submitLabel: string;
  submitting: boolean;
  onSubmit: (values: WarehouseFormValues) => void;
}

const emptyValues: WarehouseFormValues = {
  name: "",
  code: "",
  address: "",
  time_zone: "UTC",
  is_main: false,
  is_active: true,
};

export function WarehouseForm({
  initialValues,
  submitLabel,
  submitting,
  onSubmit,
}: WarehouseFormProps) {
  const [values, setValues] = useState<WarehouseFormValues>(() => ({
    ...emptyValues,
    ...initialValues,
  }));

  function update<K extends keyof WarehouseFormValues>(
    key: K,
    value: WarehouseFormValues[K],
  ) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit(values);
  }

  return (
    <form className="space-y-6" onSubmit={handleSubmit}>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="grid gap-1.5 text-sm font-medium">
          Warehouse name
          <Input
            required
            maxLength={100}
            autoComplete="organization"
            value={values.name}
            onChange={(event) => update("name", event.target.value)}
            placeholder="Central distribution centre"
          />
        </label>
        <label className="grid gap-1.5 text-sm font-medium">
          Warehouse code
          <Input
            required
            maxLength={20}
            value={values.code}
            onChange={(event) => update("code", event.target.value.toUpperCase())}
            placeholder="WH-001"
          />
        </label>
        <label className="grid gap-1.5 text-sm font-medium sm:col-span-2">
          Physical address
          <Textarea
            required
            value={values.address}
            onChange={(event) => update("address", event.target.value)}
            placeholder="Street address, city, region"
            rows={3}
          />
        </label>
        <label className="grid gap-1.5 text-sm font-medium">
          Time zone
          <Input
            required
            value={values.time_zone}
            onChange={(event) => update("time_zone", event.target.value)}
            placeholder="Africa/Lagos"
          />
        </label>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="flex items-start gap-3 rounded-lg border p-4">
          <input
            type="checkbox"
            className="mt-1 h-4 w-4 accent-primary"
            checked={values.is_main}
            onChange={(event) => update("is_main", event.target.checked)}
          />
          <span>
            <span className="block text-sm font-medium">Main warehouse</span>
            <span className="mt-1 block text-xs text-muted-foreground">
              Mark this facility as the primary warehouse.
            </span>
          </span>
        </label>
        <label className="flex items-start gap-3 rounded-lg border p-4">
          <input
            type="checkbox"
            className="mt-1 h-4 w-4 accent-primary"
            checked={values.is_active}
            onChange={(event) => update("is_active", event.target.checked)}
          />
          <span>
            <span className="block text-sm font-medium">Active</span>
            <span className="mt-1 block text-xs text-muted-foreground">
              Inactive warehouses are hidden from active operations.
            </span>
          </span>
        </label>
      </div>
      <Button
        type="submit"
        disabled={submitting}
      >
        {submitting ? "Saving…" : submitLabel}
      </Button>
    </form>
  );
}
