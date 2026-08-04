import type { ColumnDef } from "@tanstack/react-table";
import type { ClientListItem } from "@/modules/Clients/types";

export function createClientColumns({
  onView,
}: {
  onView?: (client: ClientListItem) => void;
} = {}): ColumnDef<ClientListItem>[] {
  return [
    {
      accessorKey: "client_name",
      header: "Client",
      cell: ({ row }) => (
        <button
          type="button"
          className="font-medium text-left text-foreground hover:text-primary"
          onClick={() => onView?.(row.original)}
        >
          {row.getValue("client_name")}
          
        </button>
      ),
      enableSorting: true
    },
    {
      accessorKey: "client_email",
      header: "Email",
      cell: ({ row }) => row.getValue("client_email") || "—",
      enableSorting: true
    },
    {
      accessorKey: "is_active",
      header: "Status",
      cell: ({ row }) => (row.getValue<boolean>("is_active") ? "Active" : "Inactive"),
    },
    {
      accessorKey: "requires_vat",
      header: "VAT",
      cell: ({ row }) => (row.getValue<boolean>("requires_vat") ? "Yes" : "No"),
    },
    {
      accessorKey: "created_at",
      header: "Created",
      cell: ({ row }) => new Date(row.getValue("created_at")).toLocaleDateString(),
      enableSorting: true
    },
  ];
}
