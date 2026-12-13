import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { ColumnDef, PaginationState, SortingState } from "@tanstack/react-table";
import {
  ArrowLeft,
  ArrowRight,
  ClipboardList,
  Eye,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Warehouse as WarehouseIcon,
} from "lucide-react";
import { API } from "@/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { DataTable, DataTableToolbar } from "@/components/data-table";
import { DeleteButton } from "@/components/DeleteButton";
import { WarehouseRecordDetailDialog } from "./WarehouseRecordDetailDialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { warehouseApi } from "../api/warehouse.api";
import type {
  WarehousePayload,
  WarehouseResource,
  WarehouseSection,
} from "../types";

type FieldSpec = {
  name: string;
  label: string;
  type?: "text" | "number" | "date" | "email" | "textarea" | "select" | "checkbox";
  required?: boolean;
  nullable?: boolean;
  lookup?: string;
  defaultValue?: string | boolean;
  options?: { label: string; value: string }[];
};

type SectionConfig = {
  label: string;
  title: string;
  description: string;
  endpoint: WarehouseSection;
  columns: string[];
  sortable?: string[];
  fields: FieldSpec[];
  readOnly?: boolean;
};

type LookupRecord = Record<string, unknown> & { id: number };

const statuses = (...values: string[]) =>
  values.map((value) => ({
    label: value.replaceAll("_", " ").toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase()),
    value,
  }));

const sections: Record<WarehouseSection, SectionConfig> = {
  "location-types": {
    label: "Location types",
    title: "Location types",
    description: "Configure storage classes and their per-unit rates.",
    endpoint: "location-types",
    columns: ["name", "code", "storage_rate_per_unit", "description"],
    sortable: ["name"],
    fields: [
      { name: "name", label: "Type name", required: true },
      { name: "code", label: "Type code", required: true },
      { name: "storage_rate_per_unit", label: "Storage rate per unit", type: "number", defaultValue: "0" },
      { name: "description", label: "Description", type: "textarea" },
    ],
  },
  locations: {
    label: "Locations",
    title: "Storage locations",
    description: "Manage warehouse bays, bins, and their capacity details.",
    endpoint: "locations",
    columns: ["name", "warehouse", "location_type", "barcode", "is_active"],
    sortable: ["name", "warehouse"],
    fields: [
      { name: "warehouse", label: "Warehouse", type: "select", required: true, lookup: "/warehouses/" },
      { name: "name", label: "Location code", required: true },
      { name: "location_type", label: "Location type", type: "select", lookup: "/location-types/", nullable: true },
      { name: "barcode", label: "Barcode" },
      { name: "max_capacity_volume", label: "Max volume (m³)", type: "number", nullable: true },
      { name: "max_capacity_weight", label: "Max weight (kg)", type: "number", nullable: true },
      { name: "is_active", label: "Active", type: "checkbox", defaultValue: true },
    ],
  },
  products: {
    label: "Products",
    title: "Product catalogue",
    description: "Maintain client-owned SKUs and their handling requirements.",
    endpoint: "products",
    columns: ["sku", "name", "client", "category", "unit_of_measure", "is_active"],
    sortable: ["name", "created_at"],
    fields: [
      { name: "client", label: "Client", type: "select", required: true, lookup: "/clients/" },
      { name: "name", label: "Product name", required: true },
      { name: "sku", label: "SKU", required: true },
      { name: "client_product_code", label: "Client product code" },
      { name: "category", label: "Category", type: "select", lookup: "/warehouse-categories/", nullable: true },
      { name: "unit_of_measure", label: "Unit of measure", required: true },
      { name: "description", label: "Description", type: "textarea" },
      { name: "requires_batch_tracking", label: "Track batches", type: "checkbox" },
      { name: "requires_expiry_tracking", label: "Track expiry dates", type: "checkbox" },
      { name: "is_fragile", label: "Fragile", type: "checkbox" },
      { name: "is_active", label: "Active", type: "checkbox", defaultValue: true },
    ],
  },
  inventory: {
    label: "Inventory",
    title: "Inventory",
    description: "Review stock by product, owner, location, and stock status.",
    endpoint: "inventory",
    columns: ["product", "client", "location", "quantity", "batch_number", "status"],
    sortable: ["quantity", "updated_at"],
    fields: [
      { name: "client", label: "Client", type: "select", required: true, lookup: "/clients/" },
      { name: "product", label: "Product", type: "select", required: true, lookup: "/warehouse-products/" },
      { name: "location", label: "Storage location", type: "select", required: true, lookup: "/warehouse-locations/" },
      { name: "quantity", label: "Quantity", type: "number", required: true },
      { name: "batch_number", label: "Batch number" },
      { name: "status", label: "Stock status", type: "select", required: true, defaultValue: "AVAILABLE", options: statuses("AVAILABLE", "QA_HOLD", "DAMAGED", "IN_TRANSIT", "RESERVED", "QUARANTINE") },
    ],
  },
  batches: {
    label: "Batches",
    title: "Batch and lot tracking",
    description: "Track product lots, manufacturing dates, and expiry details.",
    endpoint: "batches",
    columns: ["batch_number", "product", "client", "manufacturing_date", "expiry_date"],
    sortable: ["expiry_date"],
    fields: [
      { name: "client", label: "Client", type: "select", required: true, lookup: "/clients/" },
      { name: "product", label: "Product", type: "select", required: true, lookup: "/warehouse-products/" },
      { name: "batch_number", label: "Batch number", required: true },
      { name: "manufacturing_date", label: "Manufacturing date", type: "date", nullable: true },
      { name: "expiry_date", label: "Expiry date", type: "date", nullable: true },
    ],
  },
  inbound: {
    label: "Inbound",
    title: "Inbound shipments",
    description: "Plan incoming deliveries and monitor receiving status.",
    endpoint: "inbound",
    columns: ["po_number", "client", "warehouse", "scheduled_arrival_date", "status"],
    sortable: ["created_at", "scheduled_arrival_date", "actual_arrival_date"],
    fields: [
      { name: "po_number", label: "Purchase order", required: true },
      { name: "client", label: "Client", type: "select", required: true, lookup: "/clients/" },
      { name: "warehouse", label: "Receiving warehouse", type: "select", required: true, lookup: "/warehouses/" },
      { name: "transport_company", label: "Transport company", type: "select", required: true, lookup: "/transport-companies/" },
      { name: "scheduled_arrival_date", label: "Scheduled arrival", type: "date", required: true },
      { name: "status", label: "Status", type: "select", required: true, defaultValue: "SCHEDULED", options: statuses("SCHEDULED", "IN_TRANSIT", "ARRIVED", "RECEIVING", "COMPLETED", "CANCELLED") },
      { name: "waybill_number", label: "Waybill number" },
      { name: "notes", label: "Notes", type: "textarea" },
    ],
  },
  outbound: {
    label: "Outbound",
    title: "Outbound orders",
    description: "Coordinate order fulfilment, dispatch, and delivery.",
    endpoint: "outbound",
    columns: ["po_number", "client", "warehouse", "required_ship_date", "status"],
    sortable: ["order_date", "required_ship_date", "actual_ship_date"],
    fields: [
      { name: "po_number", label: "Purchase order" },
      { name: "client", label: "Client", type: "select", required: true, lookup: "/clients/" },
      { name: "warehouse", label: "Source warehouse", type: "select", required: true, lookup: "/warehouses/" },
      { name: "delivery_address", label: "Delivery address", type: "textarea", required: true },
      { name: "delivery_city", label: "City" },
      { name: "delivery_state", label: "State" },
      { name: "required_ship_date", label: "Required ship date", type: "date", required: true },
      { name: "status", label: "Status", type: "select", required: true, defaultValue: "PENDING", options: statuses("PENDING", "APPROVED", "PICKING", "PICKED", "SHIPPED", "DELIVERED", "CANCELLED") },
      { name: "packing_instructions", label: "Packing instructions", type: "textarea" },
    ],
  },
  picking: {
    label: "Picking",
    title: "Picking tasks",
    description: "Track the items and quantities assigned to warehouse pickers.",
    endpoint: "picking",
    columns: ["order_line", "inventory_record", "quantity_to_pick", "quantity_picked", "status"],
    sortable: ["assigned_at", "started_at"],
    fields: [
      { name: "order_line", label: "Order line", type: "select", required: true, lookup: "/order-line-items/" },
      { name: "inventory_record", label: "Inventory record", type: "select", required: true, lookup: "/inventory/" },
      { name: "quantity_to_pick", label: "Quantity to pick", type: "number", required: true },
      { name: "quantity_picked", label: "Quantity picked", type: "number" },
      { name: "status", label: "Status", type: "select", required: true, defaultValue: "PENDING", options: statuses("PENDING", "ASSIGNED", "IN_PROGRESS", "CANCELLED") },
    ],
  },
  movements: {
    label: "Movements",
    title: "Movement history",
    description: "An audit trail of receipts, transfers, picks, and stock adjustments.",
    endpoint: "movements",
    columns: ["timestamp", "action", "inventory_record", "quantity_moved", "from_location", "to_location", "reference_document"],
    sortable: ["timestamp"],
    fields: [],
    readOnly: true,
  },
  categories: {
    label: "Categories",
    title: "Product categories",
    description: "Group products for catalogue management and reporting.",
    endpoint: "categories",
    columns: ["name", "code", "description", "is_active"],
    sortable: ["name"],
    fields: [
      { name: "name", label: "Category name", required: true },
      { name: "code", label: "Category code", required: true },
      { name: "description", label: "Description", type: "textarea" },
      { name: "is_active", label: "Active", type: "checkbox", defaultValue: true },
    ],
  },
  transport: {
    label: "Transport",
    title: "Transport companies",
    description: "Maintain carriers and contact information for warehouse shipments.",
    endpoint: "transport",
    columns: ["name", "code", "company_type", "contact_email", "contact_phone", "is_active"],
    sortable: ["name", "created_at"],
    fields: [
      { name: "name", label: "Company name", required: true },
      { name: "code", label: "Company code", required: true },
      { name: "company_type", label: "Company type", type: "select", required: true, defaultValue: "BOTH", options: statuses("SUPPLIER", "COURIER", "BOTH") },
      { name: "contact_email", label: "Contact email", type: "email" },
      { name: "contact_phone", label: "Contact phone" },
      { name: "address", label: "Address", type: "textarea" },
      { name: "is_active", label: "Active", type: "checkbox", defaultValue: true },
    ],
  },
  "receiving-lines": {
    label: "Receiving lines",
    title: "Receiving line items",
    description: "Capture expected and received quantities against inbound shipments.",
    endpoint: "receiving-lines",
    columns: ["shipment", "product", "expected_quantity", "received_quantity", "damaged_quantity", "batch_number"],
    sortable: ["product"],
    fields: [
      { name: "shipment", label: "Inbound shipment", type: "select", required: true, lookup: "/inbound-shipments/" },
      { name: "product", label: "Product", type: "select", required: true, lookup: "/warehouse-products/" },
      { name: "expected_quantity", label: "Expected quantity", type: "number", required: true },
      { name: "received_quantity", label: "Received quantity", type: "number" },
      { name: "damaged_quantity", label: "Damaged quantity", type: "number" },
      { name: "batch_number", label: "Batch number" },
      { name: "expiry_date", label: "Expiry date", type: "date", nullable: true },
      { name: "assigned_location", label: "Storage location", type: "select", lookup: "/warehouse-locations/", nullable: true },
    ],
  },
  "order-lines": {
    label: "Order lines",
    title: "Outbound order lines",
    description: "Manage requested SKUs and quantities for each customer order.",
    endpoint: "order-lines",
    columns: ["order", "product", "ordered_quantity", "picked_quantity", "preferred_batch"],
    sortable: ["ordered_quantity", "picked_quantity"],
    fields: [
      { name: "order", label: "Outbound order", type: "select", required: true, lookup: "/outbound-orders/" },
      { name: "product", label: "Product", type: "select", required: true, lookup: "/warehouse-products/" },
      { name: "ordered_quantity", label: "Ordered quantity", type: "number", required: true },
      { name: "picked_quantity", label: "Picked quantity", type: "number" },
      { name: "preferred_batch", label: "Preferred batch" },
      { name: "notes", label: "Notes", type: "textarea" },
    ],
  },
};

const sectionOrder: WarehouseSection[] = [
  "inventory",
  "batches",
  "location-types",
  "locations",
  "products",
  "inbound",
  "receiving-lines",
  "outbound",
  "order-lines",
  "picking",
  "movements",
  "categories",
  "transport",
];

const lookupNames: Record<string, string[]> = {
  "/clients/": ["client_name", "name"],
  "/warehouses/": ["name", "code"],
  "/location-types/": ["name", "code"],
  "/warehouse-categories/": ["name", "code"],
  "/warehouse-products/": ["name", "sku"],
  "/warehouse-locations/": ["name", "barcode"],
  "/transport-companies/": ["name", "code"],
  "/order-line-items/": ["id", "product"],
  "/inventory/": ["id", "product", "location"],
  "/inbound-shipments/": ["po_number", "id"],
  "/outbound-orders/": ["po_number", "id"],
};

const columnLookupPaths: Record<string, string> = {
  warehouse: "/warehouses/",
  location_type: "/location-types/",
  client: "/clients/",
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

function normalizeOptions(data: unknown): LookupRecord[] {
  if (Array.isArray(data)) return data as LookupRecord[];
  if (data && typeof data === "object" && "results" in data) {
    const results = (data as { results?: LookupRecord[] }).results;
    return Array.isArray(results) ? results : [];
  }
  throw new Error("The warehouse API returned unexpected reference data.");
}

function fieldLabel(name: string) {
  return name
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function recordValue(value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "boolean") return value ? "Active" : "Inactive";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

function displayStatus(value: unknown) {
  const text = recordValue(value);
  return text.replaceAll("_", " ").toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function initialValues(fields: FieldSpec[], record?: WarehouseResource | null) {
  return Object.fromEntries(
    fields.map((field) => {
      const value = record?.[field.name];
      return [
        field.name,
        field.type === "checkbox"
          ? value === undefined
            ? Boolean(field.defaultValue)
            : Boolean(value)
          : value === null || value === undefined
            ? String(field.defaultValue ?? "")
            : String(value),
      ];
    }),
  );
}

function toPayload(
  fields: FieldSpec[],
  values: Record<string, string | boolean>,
): WarehousePayload {
  return Object.fromEntries(
    fields.map((field) => {
      const value = values[field.name];
      if (field.type === "checkbox") return [field.name, Boolean(value)];
      if (field.type === "number") {
        return [field.name, value === "" && field.nullable ? null : Number(value)];
      }
      if (field.type === "select" && field.lookup) {
        return [field.name, value === "" && field.nullable ? null : Number(value)];
      }
      return [field.name, value];
    }),
  );
}

function getLookupLabel(item: LookupRecord, path: string) {
  const keys = lookupNames[path] ?? ["name", "code", "id"];
  const label = keys
    .map((key) => item[key])
    .filter((value) => value !== undefined && value !== null && value !== "")
    .map(recordValue)
    .join(" · ");
  return label || `Record ${item.id}`;
}

function WarehouseRecordDialog({
  config,
  record,
  open,
  onOpenChange,
  onSave,
  saving,
}: {
  config: SectionConfig;
  record: WarehouseResource | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (payload: WarehousePayload) => void;
  saving: boolean;
}) {
  const fields = config.fields;
  const [values, setValues] = useState<Record<string, string | boolean>>(() =>
    initialValues(fields, record),
  );

  const lookupPaths = [...new Set(fields.flatMap((field) => (field.lookup ? [field.lookup] : [])))];
  const lookups = useQuery({
    queryKey: ["warehouse-lookups", lookupPaths],
    enabled: open && lookupPaths.length > 0,
    queryFn: async () => {
      const entries = await Promise.all(
        lookupPaths.map(async (path) => {
          const { data } = await API.get(path, { params: { page_size: 100 } });
          return [path, normalizeOptions(data)] as const;
        }),
      );
      return Object.fromEntries(entries) as Record<string, LookupRecord[]>;
    },
  });

  function setField(name: string, value: string | boolean) {
    setValues((current) => ({ ...current, [name]: value }));
  }

  function handleOpenChange(nextOpen: boolean) {
    if (nextOpen) setValues(initialValues(fields, record));
    onOpenChange(nextOpen);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{record ? `Edit ${config.label.toLowerCase()} record` : `Add ${config.label.toLowerCase()}`}</DialogTitle>
          <DialogDescription>
            Save changes to the warehouse API. Required fields are marked in the form.
          </DialogDescription>
        </DialogHeader>
        {lookups.isError && (
          <p role="alert" className="text-sm text-destructive">
            Reference data could not be loaded. Close and retry before submitting.
          </p>
        )}
        <form
          id="warehouse-record-form"
          className="grid gap-4 sm:grid-cols-2"
          onSubmit={(event) => {
            event.preventDefault();
            onSave(toPayload(fields, values));
          }}
        >
          {fields.map((field) => {
            if (field.type === "checkbox") {
              return (
                <label key={field.name} className="flex items-center gap-3 rounded-lg border p-3 text-sm">
                  <input
                    type="checkbox"
                    checked={Boolean(values[field.name])}
                    onChange={(event) => setField(field.name, event.target.checked)}
                    className="h-4 w-4 accent-primary"
                  />
                  {field.label}
                </label>
              );
            }

            return (
              <label
                key={field.name}
                className={`grid gap-1.5 text-sm font-medium ${field.type === "textarea" ? "sm:col-span-2" : ""}`}
              >
                  <span>
                    {field.label}
                    {field.required && <span className="ml-1 text-destructive" aria-hidden="true">*</span>}
                  </span>
                {field.type === "select" ? (
                  <select
                    required={field.required}
                    value={String(values[field.name] ?? "")}
                    onChange={(event) => setField(field.name, event.target.value)}
                    className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                  >
                    <option value="">Select {field.label.toLowerCase()}</option>
                    {(field.options ??
                      (field.lookup ? lookups.data?.[field.lookup]?.map((item) => ({
                        label: getLookupLabel(item, field.lookup!),
                        value: String(item.id),
                      })) : [])
                    )?.map((option) => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                ) : field.type === "textarea" ? (
                  <Textarea
                    required={field.required}
                    value={String(values[field.name] ?? "")}
                    onChange={(event) => setField(field.name, event.target.value)}
                    rows={3}
                  />
                ) : (
                  <Input
                    type={field.type ?? "text"}
                    required={field.required}
                    min={field.type === "number" ? 0 : undefined}
                    value={String(values[field.name] ?? "")}
                    onChange={(event) => setField(field.name, event.target.value)}
                  />
                )}
              </label>
            );
          })}
        </form>
        <DialogFooter>
          <DialogClose asChild>
            <Button type="button" variant="outline" disabled={saving}>Cancel</Button>
          </DialogClose>
          <Button
            type="submit"
            form="warehouse-record-form"
            disabled={saving || lookups.isError}
          >
            {saving ? "Saving…" : record ? "Save changes" : "Create record"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function WarehouseOperationsPage() {
  const { section } = useParams<{ section: WarehouseSection }>();
  const config = section ? sections[section] : undefined;
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [filterValue, setFilterValue] = useState("all");
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 25,
  });
  const [sorting, setSorting] = useState<SortingState>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<WarehouseResource | null>(null);
  const [viewing, setViewing] = useState<WarehouseResource | null>(null);

  const filterKey = config?.columns.includes("status")
    ? "status"
    : config?.columns.includes("is_active")
      ? "is_active"
      : null;
  const filterOptions =
    filterKey === "status"
      ? config?.fields.find((field) => field.name === "status")?.options ?? []
      : [
          { label: "Active", value: "true" },
          { label: "Inactive", value: "false" },
        ];

  const records = useQuery({
    queryKey: [
      "warehouse-resource",
      config?.endpoint,
      pagination,
      sorting,
      search,
      filterKey,
      filterValue,
    ],
    queryFn: () =>
      warehouseApi.listResource<WarehouseResource>(config!.endpoint, {
        page: pagination.pageIndex + 1,
        page_size: pagination.pageSize,
        ...(search.trim() ? { search: search.trim() } : {}),
        ...(filterKey && filterValue !== "all"
          ? { [filterKey]: filterValue }
          : {}),
        ...(sorting.length
          ? {
              ordering: sorting
                .map(({ id, desc }) => `${desc ? "-" : ""}${id}`)
                .join(","),
            }
          : {}),
      }),
    enabled: Boolean(config),
  });

  const lookupPaths = [...new Set(
    config?.columns.flatMap((column) =>
      columnLookupPaths[column] ? [columnLookupPaths[column]] : [],
    ) ?? [],
  )];
  const columnLookups = useQuery({
    queryKey: ["warehouse-column-lookups", lookupPaths],
    enabled: Boolean(config) && lookupPaths.length > 0,
    queryFn: async () => {
      const entries = await Promise.all(
        lookupPaths.map(async (path) => {
          const { data } = await API.get(path, { params: { page_size: 100 } });
          return [path, normalizeOptions(data)] as const;
        }),
      );
      return Object.fromEntries(entries) as Record<string, LookupRecord[]>;
    },
  });

  const save = useMutation({
    mutationFn: (payload: WarehousePayload) =>
      editing
        ? warehouseApi.updateResource(config!.endpoint, editing.id, payload)
        : warehouseApi.createResource(config!.endpoint, payload),
    onSuccess: async () => {
      toast.success(editing ? "Warehouse record updated." : "Warehouse record created.");
      setDialogOpen(false);
      setEditing(null);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["warehouse-resource", config?.endpoint] }),
        queryClient.invalidateQueries({ queryKey: ["warehouse-dashboard"] }),
        queryClient.invalidateQueries({ queryKey: ["warehouse-stats"] }),
      ]);
    },
    onError: (error) => {
      toast.error("Unable to save this warehouse record.", {
        description: error instanceof Error ? error.message : "Please review the form and try again.",
      });
    },
  });

  const remove = useMutation({
    mutationFn: (id: number) =>
      warehouseApi.deleteResource(config!.endpoint, id),
    onSuccess: async () => {
      toast.success(`${config?.label ?? "Warehouse"} record deleted.`);
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["warehouse-resource", config?.endpoint],
        }),
        queryClient.invalidateQueries({ queryKey: ["warehouse-dashboard"] }),
        queryClient.invalidateQueries({ queryKey: ["warehouse-report"] }),
      ]);
    },
    onError: (error) => {
      toast.error("Unable to delete this warehouse record.", {
        description:
          error instanceof Error
            ? error.message
            : "The record may still be in use.",
      });
    },
  });

  const columns = useMemo<ColumnDef<WarehouseResource>[]>(() => {
    const dataColumns: ColumnDef<WarehouseResource>[] = config!.columns.map(
      (column) => ({
        id: column,
        accessorKey: column,
        header: fieldLabel(column),
        enableSorting: config!.sortable?.includes(column) ?? false,
        cell: ({ row }) => {
          const value = row.original[column];
          const lookupPath = columnLookupPaths[column];
          const relatedRecord =
            lookupPath && value !== null && value !== undefined
              ? columnLookups.data?.[lookupPath]?.find(
                  (item) => item.id === Number(value),
                )
              : undefined;
          const isStatus = column === "status" || column === "is_active";

          if (isStatus) {
            return (
              <Badge
                variant={
                  value === false ||
                  value === "CANCELLED" ||
                  value === "DAMAGED"
                    ? "destructive"
                    : "secondary"
                }
              >
                {displayStatus(value)}
              </Badge>
            );
          }

          if (
            column === "quantity" ||
            column === "quantity_moved" ||
            column.endsWith("_quantity")
          ) {
            return (
              <span className="font-medium tabular-nums">
                {recordValue(value)}
              </span>
            );
          }

          if (
            (column.endsWith("_date") || column === "timestamp") &&
            typeof value === "string"
          ) {
            const date = new Date(value);
            return Number.isNaN(date.getTime())
              ? recordValue(value)
              : date.toLocaleString();
          }

          return (
            <span
              className={
                column === "po_number" ||
                column === "sku" ||
                column === "batch_number"
                  ? "font-mono text-xs"
                  : ""
              }
            >
              {relatedRecord
                ? getLookupLabel(relatedRecord, lookupPath!)
                : recordValue(value)}
            </span>
          );
        },
      }),
    );

    if (config!.readOnly) return dataColumns;

    dataColumns.push({
      id: "actions",
      header: "Actions",
      enableSorting: false,
      cell: ({ row }) => (
        <div className="flex items-center justify-end gap-1">
          <Button
            variant="ghost"
            size="icon"
            aria-label={`View ${config!.label} record ${row.original.id}`}
            onClick={() => setViewing(row.original)}
          >
            <Eye className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Edit ${config!.label} record ${row.original.id}`}
            onClick={() => {
              setEditing(row.original);
              setDialogOpen(true);
            }}
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <DeleteButton
            onDelete={() => remove.mutateAsync(row.original.id)}
            title={`Delete ${config!.label.toLowerCase()} record?`}
            description="This action cannot be undone. Records referenced by active warehouse operations may not be deletable."
            itemLabel={`${config!.label.toLowerCase()} record ${row.original.id}`}
            disabled={remove.isPending}
          />
        </div>
      ),
    });

    return dataColumns;
  }, [columnLookups.data, config, remove]);

  const totalCount = records.data?.count ?? 0;
  const pageCount = Math.max(
    1,
    Math.ceil(totalCount / pagination.pageSize),
  );

  if (!config) {
    return (
      <div className="container mx-auto py-12">
        <Card>
          <CardContent className="space-y-3 py-10 text-center">
            <h1 className="text-xl font-semibold">Warehouse section not found</h1>
            <Button asChild><Link to="/warehouse">Return to warehouse overview</Link></Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto space-y-6 py-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Button variant="ghost" className="-ml-3 mb-2" asChild>
            <Link to="/warehouse">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Warehouse overview
            </Link>
          </Button>
          <h1 className="text-3xl font-bold tracking-tight">{config.title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{config.description}</p>
        </div>
      </div>

      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {sectionOrder.map((key) => (
          <Button
            key={key}
            asChild
            variant={key === section ? "default" : "outline"}
            className="justify-between"
          >
            <Link to={`/warehouse/operations/${key}`}>
              <span className="flex items-center gap-2">
                {["inventory", "products", "receiving-lines", "order-lines"].includes(key)
                  ? <Package className="h-4 w-4" />
                  : ["picking", "movements"].includes(key)
                    ? <ClipboardList className="h-4 w-4" />
                    : <WarehouseIcon className="h-4 w-4" />}
                {sections[key].label}
              </span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        ))}
      </div>

      <DataTable
        manual
        data={records.data?.results ?? []}
        columns={columns}
        loading={records.isLoading || records.isFetching}
        error={records.error instanceof Error ? records.error : null}
        pageCount={pageCount}
        totalCount={totalCount}
        pagination={pagination}
        sorting={sorting}
        onPaginationChange={setPagination}
        onSortingChange={setSorting}
        onRetry={() => void records.refetch()}
        onRowClick={setViewing}
        emptyTitle={`No ${config.label.toLowerCase()} found`}
        emptyDescription="Try changing the filters or add a new record."
        toolbar={
          <DataTableToolbar
            left={
              <>
                <div className="relative w-full sm:max-w-xs">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={search}
                    onChange={(event) => {
                      setSearch(event.target.value);
                      setPagination((current) => ({
                        ...current,
                        pageIndex: 0,
                      }));
                    }}
                    placeholder={`Search ${config.label.toLowerCase()}`}
                    className="pl-9"
                    aria-label={`Search ${config.label.toLowerCase()}`}
                  />
                </div>
                {filterKey && (
                  <Select
                    value={filterValue}
                    onValueChange={(value) => {
                      setFilterValue(value);
                      setPagination((current) => ({
                        ...current,
                        pageIndex: 0,
                      }));
                    }}
                  >
                    <SelectTrigger className="w-full sm:w-48" aria-label={`Filter ${filterKey}`}>
                      <SelectValue placeholder={`All ${filterKey}`} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">
                        All {filterKey === "is_active" ? "statuses" : filterKey}
                      </SelectItem>
                      {filterOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </>
            }
            right={
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => void records.refetch()}
                  disabled={records.isFetching}
                >
                  <RefreshCw
                    className={`mr-2 h-4 w-4 ${records.isFetching ? "animate-spin" : ""}`}
                  />
                  Refresh
                </Button>
                {!config.readOnly && (
                  <Button
                    size="sm"
                    onClick={() => {
                      setEditing(null);
                      setDialogOpen(true);
                    }}
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Add record
                  </Button>
                )}
              </div>
            }
          />
        }
      />

      {!config.readOnly && (
        <WarehouseRecordDialog
          key={`${config.endpoint}-${editing?.id ?? "new"}`}
          config={config}
          record={editing}
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          onSave={(payload) => save.mutate(payload)}
          saving={save.isPending}
        />
      )}
      <WarehouseRecordDetailDialog
        section={config.endpoint}
        recordId={viewing?.id ?? null}
        open={viewing !== null}
        onOpenChange={(open) => {
          if (!open) setViewing(null);
        }}
      />
    </div>
  );
}
