import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, Pencil, Plus, RefreshCw } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Permission } from "@/components/auth/Permission";
import { PERMISSIONS } from "@/constants/permissions";
import { DeleteButton } from "@/components/DeleteButton";
import { DataTable } from "@/components/data-table";
import type { ColumnDef } from "@tanstack/react-table";
import { useServerTable } from "@/hooks/useServerTable";
import { useAppSelector } from "@/store/hooks";
import { taskApi } from "../api";
import { TASK_STATUS_MAP, type Task } from "../types";
import { TaskToolbar } from "../features/taskToolbar";

export default function TaskListPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const user = useAppSelector((state) => state.auth.user);

  const deleteMutation = useMutation({
    mutationFn: (taskId: number) => taskApi.delete(taskId),
    onSuccess: () => {
      toast.success("Task deleted successfully.");
      void queryClient.invalidateQueries({ queryKey: ["tasks-list"] });
      void queryClient.invalidateQueries({ queryKey: ["tasks"] });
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
          return (
            <span
              className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                row.original.status === "COMP"
                  ? "bg-green-500/10 text-green-700 dark:text-green-300"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {TASK_STATUS_MAP[row.original.status]}
            </span>
          );
        },
      },
      {
        accessorKey: "assigned_by",
        header: "Assigned By",
        cell: ({ row }) => row.original.assigned_by.username,
      },
      {
        accessorKey: "assigned_to",
        header: "Assigned To",
        cell: ({ row }) => row.original.assigned_to.username,
      },
      {
        accessorKey: "proposed_start_date",
        header: "Proposed Start",
        cell: ({ row }) => {
          const task = row.original;
          return (
            <div className="space-y-1">
              <span>{new Date(task.proposed_start_date).toLocaleString()}</span>
              {task.is_overdue && task.status !== "COMP" && (
                <span className="block text-xs font-medium text-destructive">
                  Overdue
                </span>
              )}
            </div>
          );
        },
        enableSorting: true,
      },
      {
        accessorKey: "completed_datetime",
        header: "Completed",
        cell: ({ row }) => {
          const date = row.original.completed_datetime;
          return date ? new Date(date).toLocaleString() : "—";
        },
      },
      {
        accessorKey: "created_at",
        header: "Created",
        cell: ({ row }) => new Date(row.original.created_at).toLocaleDateString(),
        enableSorting: true,
      },
      {
        id: "actions",
        header: "Actions",
        cell: ({ row }) => {
          const task = row.original;
          const isAssignee = task.assigned_to.id === Number(user?.id);
          const isAssigner = task.assigned_by.id === Number(user?.id);

          return (
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                aria-label={`View ${task.title}`}
                onClick={() => navigate(`/tasks/${task.id}`)}
              >
                <Eye className="size-4" />
              </Button>
              {isAssignee && (
                <Permission permission={PERMISSIONS.TASKS_EDIT}>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigate(`/tasks/${task.id}/edit`)}
                  >
                    <Pencil className="mr-2 size-4" />
                    Update
                  </Button>
                </Permission>
              )}
              {isAssigner && (
                <Permission permission={PERMISSIONS.TASKS_DELETE}>
                  <DeleteButton
                    onDelete={() => deleteMutation.mutateAsync(task.id)}
                    title="Delete task"
                    description={`Are you sure you want to delete "${task.title}"? This action cannot be undone.`}
                    itemLabel={`task "${task.title}"`}
                    size="icon"
                    className="h-8 w-8 p-0"
                    disabled={deleteMutation.isPending}
                  />
                </Permission>
              )}
            </div>
          );
        },
      },
    ],
    [deleteMutation, navigate, user?.id],
  );

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Tasks
          </h1>
          <p className="text-sm text-muted-foreground">
            Track tasks assigned to you and tasks you assign to others.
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
