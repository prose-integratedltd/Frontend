import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, Plus, RefreshCw } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Permission } from "@/components/auth/Permission";
import { PERMISSIONS } from "@/constants/permissions";
import { DeleteButton } from "@/components/DeleteButton";
import { DataTable } from "@/components/data-table";
import type { ColumnDef } from "@tanstack/react-table";
import { useServerTable } from "@/hooks/useServerTable";
import { TICKET_STATUS_MAP, TICKET_PRIORITY_MAP, type Ticket } from "../types";

import { ticketApi } from "../api/tickets.api";
import { TicketToolbar } from "../features/ticketToolbar";
import { TicketDetailsDrawer } from "../components/TicketsDetailDrawer";

export default function TicketListPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [selectedId, setSelectedId] = useState<number | null>(null);

  const openDrawer = (id: number) => {
    setSelectedId(id);
  };

  const deleteMutation = useMutation({
    mutationFn: (ticketId: number) => ticketApi.delete(ticketId),
    onSuccess: () => {
      toast.success("Ticket deleted successfully.");
      queryClient.invalidateQueries({ queryKey: ["tickets-list"] });
    },
    onError: () => {
      toast.error("Failed to delete ticket.", {
        description: "Please try again later.",
      });
    },
  });

  const {
    data,
    totalCount,
    pageCount,
    isLoading,
    isFetching,
    error,
    refetch,
    pagination,
    sorting,
    filters,
    setPagination,
    setSorting,
    setFilters,
    clearFilters,
  } = useServerTable<Ticket>({
    queryKey: ["tickets-list"],
    fetchFn: ticketApi.list,
    initialSorting: [{ id: "created_at", desc: true }],
    initialPageSize: 10,
  });

  const columns = useMemo<ColumnDef<Ticket>[]>(
    () => [
      {
        accessorKey: "title",
        header: "Title",
        cell: ({ row }) => (
          <button
            type="button"
            className="font-medium text-left text-foreground hover:text-primary"
            onClick={() => navigate(`/tickets/${row.original.id}`)}
          >
            {row.original.title}
          </button>
        ),
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => {
          return TICKET_STATUS_MAP[row.original.status] ?? row.original.status;
        },
        enableSorting: true,
      },
      {
        accessorKey: "priority",
        header: "Priority",
        cell: ({ row }) => {
          return (
            TICKET_PRIORITY_MAP[row.original.priority] ?? row.original.priority
          );
        },
        enableSorting: true,
      },
      {
        accessorKey: "created_by",
        header: "Created By",
        cell: ({ row }) => row.original.created_by_info?.username ?? "—",
        enableSorting: true,
      },
      {
        accessorKey: "assigned_to",
        header: "Assigned To",
        cell: ({ row }) => row.original.assigned_to_info?.username ?? "Unassigned",
        enableSorting: true,
      },
      {
        accessorKey: "created_at",
        header: "Created",
        cell: ({ row }) =>
          new Date(row.getValue("created_at")).toLocaleDateString(),
        enableSorting: true,
      },
      {
        id: "actions",
        header: "",
        cell: ({ row }) => (
          <>
            <Permission permission={PERMISSIONS.TICKETS_DELETE}>
              <DeleteButton
                onDelete={() => deleteMutation.mutateAsync(row.original.id)}
                title="Delete Ticket"
                description={`Are you sure you want to delete the ticket "${row.original.title}"? This action cannot be undone.`}
                itemLabel={`ticket "${row.original.title}"`}
                size="icon"
                className="h-8 w-8 p-0"
              />
            </Permission>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => openDrawer(row.original.id)}
            >
              <Eye className="h-4 w-4" />
            </Button>
          </>
        ),
      },
    ],
    [navigate, deleteMutation],
  );

  function renderActions() {
    return (
      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" onClick={() => refetch()}>
          <RefreshCw className="mr-2 h-4 w-4" />
          Refresh
        </Button>
        <Permission permission={PERMISSIONS.TICKETS_CREATE}>
          <Button size="sm" onClick={() => navigate("/tickets/new")}>
            <Plus className="mr-2 h-4 w-4" />
            New ticket
          </Button>
        </Permission>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Tickets
          </h1>
          <p className="text-sm text-muted-foreground">
            Review tickets, ownership, and support activity.
          </p>
        </div>
      </div>

      <DataTable
        manual
        data={data}
        columns={columns}
        loading={isLoading || isFetching}
        error={error ? (error as Error) : null}
        pageCount={pageCount}
        totalCount={totalCount}
        pagination={pagination}
        sorting={sorting}
        onPaginationChange={setPagination}
        onSortingChange={setSorting}
        onRetry={refetch}
        toolbar={
          <TicketToolbar
            filters={filters}
            setFilters={setFilters}
            clearFilters={clearFilters}
          />
        }
        actions={renderActions()}
      />

      {selectedId && (
        <TicketDetailsDrawer
          ticketId={selectedId}
          open
          onOpenChange={(open) => {
            if (!open) setSelectedId(null);
          }}
        />
      )}
    </div>
  );
}
