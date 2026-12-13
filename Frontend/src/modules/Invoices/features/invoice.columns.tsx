import { Badge } from "@/components/ui/badge";
import type { ColumnDef } from "@tanstack/react-table";
import type { InvoiceListItem, InvoiceStatus } from "@/modules/Invoices/types";
import { formatCurrency } from "@/utils/formatters";
import { Button } from "@/components/ui/button";
import { Eye } from "lucide-react";

const statusStyles: Record<InvoiceStatus, string> = {
  draft: "bg-status-draft-bg text-status-draft",

  submitted: "bg-status-submitted-bg text-status-submitted",

  paid: "bg-status-paid-bg text-status-paid",

  cancelled: "bg-status-cancelled-bg text-status-cancelled",

  overdue: "bg-status-overdue-bg text-status-overdue",

  critical_overdue:
    "bg-status-critical-overdue-bg text-status-critical-overdue",
};

export function createInvoiceColumns({
  onView,
  onInvoiceClick,
}: {
  onView?: (invoice: InvoiceListItem) => void;
  onInvoiceClick?: (invoice: InvoiceListItem) => void;
} = {}): ColumnDef<InvoiceListItem>[] {
  return [
    {
      accessorKey: "invoice_number",
      header: "Invoice",
      cell: ({ row }) => (
        <button
          type="button"
          className="font-medium text-left text-foreground hover:text-primary"
          onClick={() => onInvoiceClick?.(row.original)}
        >
          {row.getValue("invoice_number")}
        </button>
      ),
    },
    {
      accessorKey: "client_name",
      header: "Client",
      cell: ({ row }) => {
        const clientName = String(row.getValue("client_name") || "—");

        return (
          <div
            className="w-56 max-w-full whitespace-normal break-words"
            title={clientName}
          >
            {clientName}
          </div>
        );
      },
    },
    {
      accessorKey: "description",
      header: "Description",
      size: 350,
      minSize: 300,
      cell: ({ row }) => {
        const description = String(row.getValue("description") ?? "—");

        return (
          <div
            className="w-[full] line-clamp-3 whitespace-normal break-words px-0"
            title={description}
          >
            {description}
          </div>
        );
      },
    },
    {
      accessorKey: "status",
      size: 120,
      minSize: 100,
      maxSize: 140,
      header: "Status",
      cell: ({ row }) => {
        const status = String(row.getValue("status") ?? "draft");
        return (
          <div className="inline-flex">
            <Badge
              className={
                statusStyles[status as InvoiceStatus] ??
                "bg-slate-100 text-slate-700"
              }
            >
              {status.replace(/_/g, " ").toUpperCase()}
            </Badge>
          </div>
        );
      },
    },

    {
      accessorKey: "amount",
      header: "Amount",
      cell: ({ row }) => formatCurrency(row.getValue("amount")),
    },
    {
      accessorKey: "currency",
      header: "Currency",
      cell: ({ row }) => row.getValue("currency") || "NGN",
    },
    {
      accessorKey: "created_at",
      header: "Created",
      cell: ({ row }) =>
        new Date(row.getValue("created_at")).toLocaleDateString(),
    },
    {
      id: "actions",
      header: "Actions",
      enableSorting: false,
      enableHiding: false,
      cell: ({ row }) => (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => onView?.(row.original)}
        >
          <Eye />
        </Button>
      ),
    },
  ];
}
