import type { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import type { StaffMember } from "../types";

export function createStaffColumns(
  onView: (staff: StaffMember) => void,
): ColumnDef<StaffMember>[] {
  return [
    {
      accessorKey: "first_name",
      header: "Staff member",
      cell: ({ row }) => (
        <button
          type="button"
          className="text-left font-medium text-foreground hover:text-primary"
          onClick={() => onView(row.original)}
        >
          {row.original.full_name}
        </button>
      ),
    },
    { accessorKey: "email", header: "Email" },
    {
      accessorKey: "job_title",
      header: "Job title",
      cell: ({ row }) => row.original.job_title || "—",
    },
    {
      accessorKey: "department",
      header: "Department",
      cell: ({ row }) => row.original.department || "—",
    },
    {
      accessorKey: "operation_location",
      header: "Location",
      cell: ({ row }) => row.original.operation_location || "—",
    },
    {
      accessorKey: "hire_date",
      header: "Joined",
      cell: ({ row }) =>
        row.original.hire_date
          ? new Date(`${row.original.hire_date}T00:00:00`).toLocaleDateString()
          : "—",
    },
    {
      accessorKey: "is_active",
      header: "Status",
      cell: ({ row }) => (
        <Badge variant={row.original.is_active ? "default" : "secondary"}>
          {row.original.is_active ? "Active" : "Inactive"}
        </Badge>
      ),
    },
  ];
}
