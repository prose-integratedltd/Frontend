import { Badge } from "@/components/ui/badge";
import type { ColumnDef } from "@tanstack/react-table";
import type { InvoiceListItem } from "@/modules/Invoices/types";

const statusStyles: Record<string, string> = {
  draft: "bg-slate-100 text-slate-700",
  submitted: "bg-blue-100 text-blue-700",
  paid: "bg-emerald-100 text-emerald-700",
  cancelled: "bg-rose-100 text-rose-700",
  overdue: "bg-amber-100 text-amber-700",
  critical_overdue: "bg-red-100 text-red-700",
};

export function createInvoiceColumns({
  onView,
}: {
  onView?: (invoice: InvoiceListItem) => void;
} = {}): ColumnDef<InvoiceListItem>[] {
  return [
    {
      accessorKey: "invoice_number",
      header: "Invoice",
      cell: ({ row }) => (
        <button
          type="button"
          className="font-medium text-left text-foreground hover:text-primary"
          onClick={() => onView?.(row.original)}
        >
          {row.getValue("invoice_number")}
        </button>
      ),
    },
    {
      accessorKey: "client_name",
      header: "Client",
      cell: ({ row }) => row.getValue("client_name") || "—",
    },
    {
      accessorKey: "description",
      header: "Description",
      cell: ({ row }) => row.getValue("description") || "—",
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const status = String(row.getValue("status") ?? "draft");
        return <Badge className={statusStyles[status] ?? "bg-slate-100 text-slate-700"}>{status.replace(/_/g, " ")}</Badge>;
      },
    },
    {
      accessorKey: "amount",
      header: "Amount",
      cell: ({ row }) => {
        const amount = row.getValue<number>("amount");
        return amount ? `${amount.toFixed(2)}` : "0.00";
      },
    },
    {
      accessorKey: "currency",
      header: "Currency",
      cell: ({ row }) => row.getValue("currency") || "NGN",
    },
    {
      accessorKey: "created_at",
      header: "Created",
      cell: ({ row }) => new Date(row.getValue("created_at")).toLocaleDateString(),
    },
  ];
}
