import { type ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge"; // Note: Ensure you import your actual Badge from your UI library
// If using standard Shadcn Badge:
// import { Badge } from "@/components/ui/badge";
import {
  MoreHorizontal,
  Eye,
  Edit,
  Trash2,
  Play,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

/**
 * Concrete type structure representing our Django Job model schema
 */
export interface Job {
  id: string;
  title: string;
  client_name: string;
  status: "PENDING" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";
  priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
  created_at: string;
  budget: number;
}

// Inline badge styling helper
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

function getPriorityBadge(priority: Job["priority"]) {
  switch (priority) {
    case "URGENT":
      return (
        <span className="inline-flex items-center rounded-md bg-red-50 px-2 py-1 text-xs font-medium text-red-700 ring-1 ring-inset ring-red-600/10">
          Urgent
        </span>
      );
    case "HIGH":
      return (
        <span className="inline-flex items-center rounded-md bg-orange-50 px-2 py-1 text-xs font-medium text-orange-700 ring-1 ring-inset ring-orange-600/10">
          High
        </span>
      );
    case "MEDIUM":
      return (
        <span className="inline-flex items-center rounded-md bg-yellow-50 px-2 py-1 text-xs font-medium text-yellow-800 ring-1 ring-inset ring-yellow-600/15">
          Medium
        </span>
      );
    case "LOW":
      return (
        <span className="inline-flex items-center rounded-md bg-slate-50 px-2 py-1 text-xs font-medium text-slate-600 ring-1 ring-inset ring-slate-500/10">
          Low
        </span>
      );
  }
}

export const createJobsColumns = (callbacks: {
  onView: (job: Job) => void;
  onEdit: (job: Job) => void;
  onDelete: (job: Job) => void;
}): ColumnDef<Job, any>[] => [
  {
    accessorKey: "id",
    header: "Job ID",
    cell: ({ row }) => (
      <span className="font-mono text-xs uppercase">{row.getValue("id")}</span>
    ),
    enableSorting: true,
  },
  {
    accessorKey: "title",
    header: "Job Title",
    cell: ({ row }) => (
      <span className="font-medium text-foreground">
        {row.getValue("title")}
      </span>
    ),
    enableSorting: true,
  },
  {
    accessorKey: "client_name",
    header: "Client",
    cell: ({ row }) => <span>{row.getValue("client_name")}</span>,
    enableSorting: true,
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => getStatusBadge(row.getValue("status")),
    enableSorting: true,
  },
  {
    accessorKey: "priority",
    header: "Priority",
    cell: ({ row }) => getPriorityBadge(row.getValue("priority")),
    enableSorting: true,
  },
  {
    accessorKey: "budget",
    header: "Budget",
    cell: ({ row }) => {
      const amount = parseFloat(row.getValue("budget"));
      const formatted = new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
      }).format(amount);
      return <span className="font-medium">{formatted}</span>;
    },
    enableSorting: true,
  },
  {
    accessorKey: "created_at",
    header: "Created Date",
    cell: ({ row }) => {
      const dateVal = new Date(row.getValue("created_at"));
      return (
        <span className="text-muted-foreground">
          {dateVal.toLocaleDateString()}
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
