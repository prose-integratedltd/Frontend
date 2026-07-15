import { type ColumnDef } from "@tanstack/react-table";
import { MoreHorizontal, Eye, Edit, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export interface Job {
  id: number;
  job_id: string;
  job_type: "SEA_CLEARING" | "AIR_CLEARING" | "TRANSPORT" | "PACKING_MOVING" | "CAR_HIRE" | "LETTER_DELIVERY";
  status: "PENDING" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";
  reference_number: string | null;
  created_by_username: string;
  assigned_to_username: string | null;
  created_at: string;
  updated_at: string;
}

function getStatusBadge(status: Job["status"]) {
  switch (status) {
    case "COMPLETED":
      return (
        <span className="inline-flex items-center rounded-md bg-green-50 px-2 py-1 text-xs font-medium text-green-700 ring-1 ring-inset ring-green-600/20">
          Completed
        </span>
      );
    case "IN_PROGRESS":
      return (
        <span className="inline-flex items-center rounded-md bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700 ring-1 ring-inset ring-blue-700/10">
          In Progress
        </span>
      );
    case "PENDING":
      return (
        <span className="inline-flex items-center rounded-md bg-yellow-50 px-2 py-1 text-xs font-medium text-yellow-800 ring-1 ring-inset ring-yellow-600/15">
          Pending
        </span>
      );
    case "CANCELLED":
      return (
        <span className="inline-flex items-center rounded-md bg-gray-50 px-2 py-1 text-xs font-medium text-gray-600 ring-1 ring-inset ring-gray-500/10">
          Cancelled
        </span>
      );
  }
}

function getJobTypeBadge(jobType: Job["job_type"]) {
  const labels: Record<Job["job_type"], string> = {
    SEA_CLEARING: "Sea Clearing",
    AIR_CLEARING: "Air Clearing",
    TRANSPORT: "Transport",
    PACKING_MOVING: "Packing/Moving",
    CAR_HIRE: "Car Hire",
    LETTER_DELIVERY: "Letter Delivery",
  };

  return (
    <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-800 ring-1 ring-inset ring-slate-600/20">
      {labels[jobType] || jobType}
    </span>
  );
}

export const createJobsColumns = (callbacks: {
  onView: (job: Job) => void;
  onEdit: (job: Job) => void;
  onDelete: (job: Job) => void;
}): ColumnDef<Job, any>[] => [
  {
    accessorKey: "job_id",
    header: "Job ID",
    cell: ({ row }) => (
      <span className="font-mono text-xs font-semibold tracking-wider text-foreground">
        {row.getValue("job_id")}
      </span>
    ),
    enableSorting: true,
  },
  {
    accessorKey: "job_type",
    header: "Operation Type",
    cell: ({ row }) => getJobTypeBadge(row.getValue("job_type")),
    enableSorting: true,
  },
  {
    accessorKey: "reference_number",
    header: "Ref Number",
    cell: ({ row }) => (
      <span className="text-muted-foreground font-mono text-xs">
        {row.getValue("reference_number") || "—"}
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
    accessorKey: "assigned_to_username",
    header: "Assigned To",
    cell: ({ row }) => (
      <span className="text-sm font-medium">
        {row.getValue("assigned_to_username") || (
          <span className="text-muted-foreground italic text-xs">Unassigned</span>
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
            year: 'numeric',
            month: 'short',
            day: 'numeric'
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
            <DropdownMenuItem
              onClick={() => callbacks.onEdit(job)}
              className="gap-2 cursor-pointer"
            >
              <Edit className="h-4 w-4 text-muted-foreground" /> Edit Job
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => callbacks.onDelete(job)}
              className="gap-2 text-destructive focus:text-destructive cursor-pointer"
            >
              <Trash2 className="h-4 w-4" /> Delete Job
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];