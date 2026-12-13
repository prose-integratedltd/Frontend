import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { CircleAlert, Warehouse as WarehouseIcon } from "lucide-react";
import { API } from "@/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { warehouseApi } from "../api/warehouse.api";
import type { WarehouseSection } from "../types";

const sectionLabels: Record<WarehouseSection, string> = {
  locations: "Storage location",
  "location-types": "Location type",
  products: "Product",
  inventory: "Inventory record",
  batches: "Batch",
  inbound: "Inbound shipment",
  outbound: "Outbound order",
  picking: "Picking task",
  movements: "Stock movement",
  categories: "Product category",
  transport: "Transport company",
  "receiving-lines": "Receiving line",
  "order-lines": "Order line",
};

const referencePaths: Record<string, string> = {
  client: "/clients/",
  warehouse: "/warehouses/",
  location_type: "/location-types/",
  category: "/warehouse-categories/",
  product: "/warehouse-products/",
  location: "/warehouse-locations/",
  from_location: "/warehouse-locations/",
  to_location: "/warehouse-locations/",
  transport_company: "/transport-companies/",
  shipment: "/inbound-shipments/",
  order: "/outbound-orders/",
  order_line: "/order-line-items/",
  inventory_record: "/inventory/",
};

const referenceLabelKeys: Record<string, string[]> = {
  client: ["name", "client_name", "code"],
  warehouse: ["name"],
  transport_company: ["name"],
  location_type: ["name", "code"],
  category: ["name", "code"],
  product: ["name", "sku"],
  location: ["name", "barcode"],
  from_location: ["name", "barcode"],
  to_location: ["name", "barcode"],
  shipment: ["po_number"],
  order: ["po_number"],
  order_line: ["id"],
  inventory_record: ["id"],
};

function labelFor(key: string) {
  return key.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function isReferenceId(value: unknown): value is string | number {
  return (
    typeof value === "number" ||
    (typeof value === "string" && /^\d+$/.test(value))
  );
}

function referenceLabel(field: string, record: Record<string, unknown>) {
  const label = (referenceLabelKeys[field] ?? ["name", "code", "id"])
    .map((key) => record[key])
    .find((value) => value !== null && value !== undefined && value !== "");
  return label === undefined ? "Unavailable" : String(label);
}

function displayValue(value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (typeof value === "object") return JSON.stringify(value);
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}T/.test(value)) {
    const date = new Date(value);
    if (!Number.isNaN(date.getTime())) return date.toLocaleString();
  }
  return String(value);
}

interface WarehouseRecordDetailDialogProps {
  section: WarehouseSection;
  recordId: number | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function WarehouseRecordDetailDialog({
  section,
  recordId,
  open,
  onOpenChange,
}: WarehouseRecordDetailDialogProps) {
  const kind = sectionLabels[section];
  const record = useQuery({
    queryKey: ["warehouse-record", section, recordId],
    queryFn: () => {
      if (recordId === null) {
        throw new Error("A warehouse record must be selected.");
      }
      return warehouseApi.getResource(section, recordId);
    },
    enabled: open && recordId !== null,
  });

  const fields = useMemo(
    () =>
      record.data
        ? Object.entries(record.data).filter(
        ([key]) => key !== "id" && key !== "created_by" && key !== "updated_by",
          )
        : [],
    [record.data],
  );
  const referenceFields = useMemo(
    () =>
      fields.filter(
        ([key, value]) => key in referencePaths && isReferenceId(value),
      ),
    [fields],
  );
  const references = useQuery({
    queryKey: [
      "warehouse-record-references",
      referenceFields.map(([key, id]) => [key, referencePaths[key], id]),
    ],
    queryFn: async () => {
      const entries = await Promise.all(
        referenceFields.map(async ([key, id]) => {
          const path = referencePaths[key];
          const { data } = await API.get(`${path}${encodeURIComponent(String(id))}/`);
          if (!data || typeof data !== "object" || Array.isArray(data)) {
            throw new Error(`Reference data for ${labelFor(key)} is invalid.`);
          }
          return [key, data as Record<string, unknown>] as const;
        }),
      );
      return Object.fromEntries(entries) as Record<string, Record<string, unknown>>;
    },
    enabled: open && record.data !== undefined && referenceFields.length > 0,
  });
  const title =
    record.data?.name ??
    record.data?.sku ??
    record.data?.po_number ??
    record.data?.batch_number ??
    record.data?.reference_document ??
    `Record #${recordId}`;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <div className="flex items-start gap-3 pr-8">
            <span className="rounded-lg bg-muted p-2">
              <WarehouseIcon className="h-5 w-5 text-muted-foreground" />
            </span>
            <div className="min-w-0">
              <DialogTitle className="text-xl">{String(title)}</DialogTitle>
              <DialogDescription className="mt-1">
                {kind}
                {recordId !== null ? ` · Record #${recordId}` : ""}
              </DialogDescription>
            </div>
            {typeof record.data?.status === "string" && (
              <Badge className="ml-auto">
                {labelFor(record.data.status)}
              </Badge>
            )}
          </div>
        </DialogHeader>

        {record.isLoading && (
          <div className="grid gap-4 sm:grid-cols-2">
            {Array.from({ length: 6 }, (_, index) => (
              <div key={index} className="space-y-2">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-5 w-full" />
              </div>
            ))}
          </div>
        )}

        {record.isError && (
          <div className="space-y-2 rounded-lg border border-destructive/20 bg-destructive/5 p-4">
            <div className="flex items-center gap-2 font-medium text-destructive">
              <CircleAlert className="h-4 w-4" />
              Could not load this {kind.toLowerCase()}.
            </div>
            <p className="text-sm text-muted-foreground">
              {record.error instanceof Error
                ? record.error.message
                : "The record may have been removed."}
            </p>
          </div>
        )}

        {references.isError && (
          <p role="alert" className="text-sm text-destructive">
            Some related record names could not be loaded.
          </p>
        )}

        {record.data && (
          fields.length ? (
            <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
              {fields.map(([key, value]) => (
                <div key={key} className="min-w-0">
                  <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    {labelFor(key)}
                  </dt>
                  <dd className="mt-1 break-words text-sm">
                    {key in referencePaths && isReferenceId(value)
                      ? references.isLoading
                        ? <Skeleton className="mt-1 h-4 w-32" />
                        : referenceLabel(key, references.data?.[key] ?? {})
                      : displayValue(value)}
                  </dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="text-sm text-muted-foreground">
              No additional details are available for this record.
            </p>
          )
        )}

        <DialogFooter>
          <DialogClose asChild>
            <Button type="button" variant="outline">Close</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
