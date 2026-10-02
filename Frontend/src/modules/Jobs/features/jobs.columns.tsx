import { type ColumnDef } from "@tanstack/react-table";
import { MoreHorizontal, Eye, Edit, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Permission } from "@/components/auth/Permission";
import { PERMISSIONS } from "@/constants/permissions";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { JobListItem } from "../types";


function getStatusBadge(status: JobListItem["status"]) {
  switch (status) {
    case "completed":
      return (
        <span className="inline-flex items-center rounded-lg bg-green-50 px-2 py-1 text-xs font-medium text-green-700 ring-1 ring-inset ring-green-600/20">
          Completed
        </span>
      );
    case "in_progress":
      return (
        <span className="inline-flex items-center rounded-lg bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700 ring-1 ring-inset ring-blue-700/10">
          In Progress
        </span>
      );
    case "on_hold":
      return (
        <span className="inline-flex items-center rounded-lg bg-blue-50 px-2 py-1 text-xs font-medium text-gray-700 ring-1 ring-inset ring-gray-700/10">
          On Hold
        </span>
      );
    case "pending":
      return (
        <span className="inline-flex items-center rounded-lg bg-yellow-50 px-2 py-1 text-xs font-medium text-yellow-800 ring-1 ring-inset ring-yellow-600/15">
          Pending
        </span>
      );
    case "cancelled":
      return (
        <span className="inline-flex items-center rounded-lg bg-gray-50 px-2 py-1 text-xs font-medium text-red-600 ring-1 ring-inset ring-red-500/10">
          Cancelled
        </span>
      );
  }
}

function getJobTypeBadge(jobType: JobListItem["job_type"]) {
  const labels: Record<JobListItem["job_type"], string> = {
    sea: "Sea Clearing",
    air: "Air Clearing",
    transport: "Transport",
    packing: "Packing/Moving",
    car_hire: "Car Hire",
    letter_delivery: "Letter Delivery",
    others: "Other",
  };

  return (
    <span className="inline-flex items-center rounded-lg bg-slate-100 px-2 py-1 text-xs font-medium text-slate-800 ring-1 ring-inset ring-slate-600/20">
      {labels[jobType] || jobType}
    </span>
  );
}

export const JobsTableColumns = (callbacks: {
  onView: (job: JobListItem) => void;
  onEdit: (job: JobListItem) => void;
  onDelete: (job: JobListItem) => void;
}): ColumnDef<JobListItem, any>[] => [
  {
    accessorKey: "job_id",
    header: "Job ID",
    cell: ({ row }) => (
      <button
        type="button"
        className="font-medium text-left text-foreground hover:text-primary"
        onClick={() => callbacks.onView?.(row.original)}
      >
        {row.getValue("job_id")}
      </button>
    ),
    enableSorting: true,
  },
  {
    accessorKey: "job_type",
    header: "Job Type",
    cell: ({ row }) => getJobTypeBadge(row.getValue("job_type")),
    enableSorting: true,
  },
  {
    accessorKey: "invoice_status",
    header: "Invoice Status",
    cell: ({ row }) => (
      <span className="text-muted-foreground text-sm">
        {row.getValue("invoice_status") || "None"}
      </span>
    ),
    enableSorting: true,
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => getStatusBadge(row.getValue("status")),
    enableSorting: true,
  },
  {
    accessorKey: "client_name",
    header: "Client",
    cell: ({ row }) => (
      <span className="text-sm font-medium">
        {row.getValue("client_name") || (
          <span className="text-muted-foreground italic text-xs">
            Unassigned
          </span>
        )}
      </span>
    ),
    enableSorting: true,
  },
  {
    accessorKey: "created_at",
    header: "Created Date",
    cell: ({ row }) => {
      const dateVal = new Date(row.getValue("created_at"));
      return (
        <span className="text-muted-foreground text-xs">
          {dateVal.toLocaleDateString(undefined, {
            year: "numeric",
            month: "short",
            day: "numeric",
          })}
        </span>
      );
    },
    enableSorting: true,
  },
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => {
      const job = row.original;
      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <span className="sr-only">Open action menu</span>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuItem
              onClick={() => callbacks.onView(job)}
              className="gap-2 cursor-pointer"
            >
              <Eye className="h-4 w-4 text-muted-foreground" /> View Details
            </DropdownMenuItem>
            <Permission permission={PERMISSIONS.JOBS_EDIT}>
              <DropdownMenuItem
                onClick={() => callbacks.onEdit(job)}
                className="gap-2 cursor-pointer"
              >
                <Edit className="h-4 w-4 text-muted-foreground" /> Edit Job
              </DropdownMenuItem>
            </Permission>
            <DropdownMenuSeparator />
            <Permission permission={PERMISSIONS.JOBS_DELETE}>
              <DropdownMenuItem
                onClick={() => callbacks.onDelete(job)}
                className="gap-2 text-destructive focus:text-destructive cursor-pointer"
              >
                <Trash2 className="h-4 w-4" /> Delete Job
              </DropdownMenuItem>
            </Permission>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];
