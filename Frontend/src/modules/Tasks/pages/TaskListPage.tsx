import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, RefreshCw } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Permission } from "@/components/auth/Permission";
import { PERMISSIONS } from "@/constants/permissions";
import { DeleteButton } from "@/components/DeleteButton";
import { DataTable } from "@/components/data-table";
import type { ColumnDef } from "@tanstack/react-table";
import { useServerTable } from "@/hooks/useServerTable";
import { taskApi } from "../api";
import { TASK_STATUS_MAP, type Task } from "../types";
import { TaskToolbar } from "../features/taskToolbar";

export default function TaskListPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const deleteMutation = useMutation({
    mutationFn: (taskId: number) => taskApi.delete(taskId),
    onSuccess: () => {
      toast.success("Task deleted successfully.");
      queryClient.invalidateQueries({ queryKey: ["tasks-list"] });
    },
    onError: () => {
      toast.error("Failed to delete task.", {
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
  } = useServerTable<Task>({
    queryKey: ["tasks-list"],
    fetchFn: taskApi.list,
    initialSorting: [{ id: "created_at", desc: true }],
    initialPageSize: 10,
  });

  const columns = useMemo<ColumnDef<Task>[]>(
    () => [
      {
        accessorKey: "title",
        header: "Title",
        cell: ({ row }) => (
          <button
            type="button"
            className="font-medium text-left text-foreground hover:text-primary"
            onClick={() => navigate(`/tasks/${row.original.id}`)}
          >
            {row.original.title}
          </button>
        ),
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => {
          return TASK_STATUS_MAP[row.original.status];
        },
        enableSorting: true,
      },
      {
        accessorKey: "assigned_by",
        header: "Assigned By",
        cell: ({ row }) => `${row.original.assigned_by.username}`,
        enableSorting: true,
      },
      {
        accessorKey: "assigned_to",
        header: "Assigned To",
        cell: ({ row }) => `${row.original.assigned_to.username}`,
        enableSorting: true,
      },

      {
        accessorKey: "proposed_start_date",
        header: "Proposed Start",
        cell: ({ row }) => {
          const date = row.getValue("proposed_start_date") as string;
          return date ? new Date(date).toLocaleDateString() : "—";
        },
        enableSorting: true,
      },
      {
        accessorKey: "completed_datetime",
        header: "Completed",
        cell: ({ row }) => {
          const date = row.getValue("completed_datetime") as string | null;
          return date ? new Date(date).toLocaleDateString() : "—";
        },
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
          <Permission permission={PERMISSIONS.TASKS_DELETE}>
            <DeleteButton
              onDelete={() => deleteMutation.mutateAsync(row.original.id)}
              title="Delete Task"
              description={`Are you sure you want to delete the task "${row.original.title}"? This action cannot be undone.`}
              itemLabel={`task "${row.original.title}"`}
              size="icon"
              className="h-8 w-8 p-0"
            />
          </Permission>
        ),
      },
    ],
    [navigate],
  );

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Tasks
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage operational tasks and follow-up work.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh
          </Button>
          <Permission permission={PERMISSIONS.TASKS_CREATE}>
            <Button size="sm" onClick={() => navigate("/tasks/new")}>
              <Plus className="mr-2 h-4 w-4" />
              New task
            </Button>
          </Permission>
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
          <TaskToolbar
            filters={filters}
            setFilters={setFilters}
            clearFilters={clearFilters}
          />
        }
      />
    </div>
  );
}
