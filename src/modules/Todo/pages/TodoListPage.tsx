import { useMemo, useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  Circle,
  Plus,
  RefreshCw,
} from "lucide-react";
import {
  useMutation,
  useQueries,
  useQueryClient,
} from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { toast } from "sonner";
import { DeleteButton } from "@/components/DeleteButton";
import { DataTable } from "@/components/data-table";
import { DynamicForm } from "@/components/forms/DynamicForm";
import { Permission } from "@/components/auth/Permission";
import { PERMISSIONS } from "@/constants/permissions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useServerTable } from "@/hooks/useServerTable";
import { todosApi } from "../api";
import { TodoExportModal } from "../components/TodoExportModal";
import { createTodoFormConfig } from "../forms/todoFormConfig";
import { TodoToolbar } from "../features/todoToolbar";
import type { Todo } from "../types";

function localDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function displayDate(date: string) {
  return new Date(`${date}T12:00:00`).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function progressColor(progress: number) {
  if (progress === 100) return "text-emerald-600 dark:text-emerald-400";
  return "text-primary";
}

function getProgressPeriods(date: string) {
  const selected = new Date(`${date}T12:00:00`);
  const weekStart = new Date(selected);
  weekStart.setDate(selected.getDate() - ((selected.getDay() + 6) % 7));
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 6);

  const year = selected.getFullYear();
  const month = selected.getMonth();

  return [
    { key: "daily", label: "Daily", start: date, end: date },
    {
      key: "weekly",
      label: "Weekly",
      start: localDate(weekStart),
      end: localDate(weekEnd),
    },
    {
      key: "monthly",
      label: "Monthly",
      start: localDate(new Date(year, month, 1)),
      end: localDate(new Date(year, month + 1, 0)),
    },
    {
      key: "yearly",
      label: "Yearly",
      start: localDate(new Date(year, 0, 1)),
      end: localDate(new Date(year, 11, 31)),
    },
  ];
}

function TodoProgressGauge({
  label,
  range,
  completed,
  total,
  isLoading,
  isError,
}: {
  label: string;
  range: string;
  completed: number;
  total: number;
  isLoading: boolean;
  isError: boolean;
}) {
  const progress = total > 0 ? Math.round((completed / total) * 100) : 0;
  const circumference = 2 * Math.PI * 34;

  return (
    <Card>
      <CardContent className="flex items-center gap-4 p-5">
        <div
          className="relative flex h-20 w-20 shrink-0 items-center justify-center"
          role="progressbar"
          aria-label={`${label} task completion`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={isLoading || isError ? undefined : progress}
        >
          <svg className="h-20 w-20 -rotate-90" viewBox="0 0 80 80" aria-hidden="true">
            <circle
              cx="40"
              cy="40"
              r="34"
              fill="none"
              className="stroke-muted"
              strokeWidth="7"
            />
            <circle
              cx="40"
              cy="40"
              r="34"
              fill="none"
              className="stroke-primary transition-all duration-500"
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={circumference * (1 - progress / 100)}
            />
          </svg>
          <span
            className={`absolute text-sm font-bold ${progressColor(progress)}`}
          >
            {isLoading ? "…" : isError ? "!" : `${progress}%`}
          </span>
        </div>
        <div className="min-w-0">
          <p className="font-semibold">{label} progress</p>
          <p className="text-xs text-muted-foreground">{range}</p>
          {isError ? (
            <p role="alert" className="mt-1 text-sm text-destructive">
              Could not load progress.
            </p>
          ) : (
            <p className="mt-1 text-sm text-muted-foreground">
              {isLoading ? "Loading tasks…" : `${completed} / ${total} complete`}
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export default function TodoListPage() {
  const queryClient = useQueryClient();
  const today = localDate(new Date());
  const [selectedDate, setSelectedDate] = useState(today);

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
  } = useServerTable<Todo>({
    queryKey: ["todos-list"],
    fetchFn: todosApi.list,
    initialFilters: { "date__gte": selectedDate, "date__lte": selectedDate },
    initialSorting: [{ id: "date", desc: true }],
    initialPageSize: 10,
  });

  const progressPeriods = useMemo(
    () => getProgressPeriods(selectedDate),
    [selectedDate],
  );
  const progressQueries = useQueries({
    queries: progressPeriods.flatMap((period) => [
      {
        queryKey: [
          "todos-progress",
          period.key,
          period.start,
          period.end,
          "total",
        ],
        queryFn: () =>
          todosApi.list({
            "date__gte": period.start,
            "date__lte": period.end,
            page_size: 1,
          }),
        staleTime: 5000,
      },
      {
        queryKey: [
          "todos-progress",
          period.key,
          period.start,
          period.end,
          "completed",
        ],
        queryFn: () =>
          todosApi.list({
            "date__gte": period.start,
            "date__lte": period.end,
            is_completed: true,
            page_size: 1,
          }),
        staleTime: 5000,
      },
    ]),
  });

  const refreshTodos = () => {
    queryClient.invalidateQueries({ queryKey: ["todos-list"] });
    queryClient.invalidateQueries({ queryKey: ["todos-progress"] });
  };

  const toggleMutation = useMutation({
    mutationFn: ({ id, is_completed }: { id: number; is_completed: boolean }) =>
      todosApi.update(id, { is_completed }),
    onSuccess: () => refreshTodos(),
    onError: () =>
      toast.error("Could not update task", {
        description: "Please try again.",
      }),
  });

  const deleteMutation = useMutation({
    mutationFn: todosApi.delete,
    onSuccess: () => {
      toast.success("Task deleted.");
      refreshTodos();
    },
    onError: () =>
      toast.error("Could not delete task", {
        description: "Please try again.",
      }),
  });

  const formConfig = useMemo(() => createTodoFormConfig(), []);
  const dateTaskCount = progressQueries[0]?.data?.count ?? 0;

  const columns = useMemo<ColumnDef<Todo>[]>(
    () => [
      {
        id: "completed",
        header: "Done",
        enableSorting: false,
        cell: ({ row }) => (
          <Permission permission={PERMISSIONS.TODOS_EDIT}>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              disabled={toggleMutation.isPending}
              aria-label={
                row.original.is_completed
                  ? `Mark ${row.original.title} incomplete`
                  : `Mark ${row.original.title} complete`
              }
              onClick={() =>
                toggleMutation.mutate({
                  id: row.original.id,
                  is_completed: !row.original.is_completed,
                })
              }
            >
              {row.original.is_completed ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              ) : (
                <Circle className="h-5 w-5 text-muted-foreground" />
              )}
            </Button>
          </Permission>
        ),
      },
      {
        accessorKey: "title",
        header: "Description",
        enableSorting: true,
        cell: ({ row }) => (
          <span
            className={
              row.original.is_completed
                ? "font-medium text-muted-foreground line-through"
                : "font-medium text-foreground"
            }
          >
            {row.original.title}
          </span>
        ),
      },
      {
        accessorKey: "date",
        header: "Date",
        enableSorting: true,
        cell: ({ row }) =>
          new Date(`${row.original.date}T12:00:00`).toLocaleDateString(),
      },
      {
        accessorKey: "is_completed",
        header: "Status",
        enableSorting: true,
        cell: ({ row }) => (
          <Badge variant={row.original.is_completed ? "default" : "secondary"}>
            {row.original.is_completed ? "Completed" : "To do"}
          </Badge>
        ),
      },
      {
        id: "actions",
        header: "",
        enableSorting: false,
        cell: ({ row }) => (
          <Permission permission={PERMISSIONS.TODOS_DELETE}>
            <DeleteButton
              onDelete={() => deleteMutation.mutateAsync(row.original.id)}
              title="Delete task"
              description={`Delete "${row.original.title}"? This action cannot be undone.`}
              itemLabel={`task "${row.original.title}"`}
              disabled={deleteMutation.isPending}
              size="icon"
              className="h-8 w-8"
            />
          </Permission>
        ),
      },
    ],
    [deleteMutation, toggleMutation],
  );

  const handleDateChange = (date: string) => {
    if (!date) return;
    setSelectedDate(date);
    setFilters({ "date__gte": date, "date__lte": date });
  };

  const resetTodoFilters = () => {
    setSelectedDate(today);
    clearFilters();
  };

  return (
    <div className="container mx-auto space-y-6 py-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            My todos
          </h1>
          <p className="text-sm text-muted-foreground">
            Track your tasks, filter by date and status, and sort the list.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={refreshTodos}
            disabled={isFetching}
          >
            <RefreshCw
              className={`mr-2 h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
            />
            Refresh
          </Button>
          <TodoExportModal today={today} />
        </div>
      </div>

      <Card>
        <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <CalendarDays className="h-5 w-5 text-primary" />
            <label htmlFor="todo-date" className="text-sm font-medium">
              Summary date and new-task date
            </label>
            <Input
              id="todo-date"
              type="date"
              value={selectedDate}
              onChange={(event) => handleDateChange(event.target.value)}
              className="w-auto"
            />
            {selectedDate !== today && (
              <Button
                type="button"
                variant="link"
                size="sm"
                className="px-0"
                onClick={() => handleDateChange(today)}
              >
                Go to today
              </Button>
            )}
          </div>
          <p className="text-sm text-muted-foreground">
            {new Date(`${selectedDate}T12:00:00`).toLocaleDateString(undefined, {
              weekday: "long",
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </p>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {progressPeriods.map((period, index) => {
          const totalQuery = progressQueries[index * 2];
          const completedQuery = progressQueries[index * 2 + 1];

          return (
            <TodoProgressGauge
              key={period.key}
              label={period.label}
              range={`${displayDate(period.start)} – ${displayDate(period.end)}`}
              total={totalQuery?.data?.count ?? 0}
              completed={completedQuery?.data?.count ?? 0}
              isLoading={Boolean(totalQuery?.isLoading || completedQuery?.isLoading)}
              isError={Boolean(totalQuery?.isError || completedQuery?.isError)}
            />
          );
        })}
      </div>

      <Permission permission={PERMISSIONS.TODOS_CREATE}>
        <div id="todo-add-form">
          <DynamicForm
            config={formConfig}
            submitEndpoint="/todos/"
            queryKey="todos-list"
            transformData={(data) => {
              if (
                typeof data !== "object" ||
                data === null ||
                !("title" in data) ||
                typeof data.title !== "string"
              ) {
                throw new Error("The task title is required.");
              }
              return {
                ...data,
                date: selectedDate,
                is_completed: false,
                order: dateTaskCount,
              };
            }}
            onSuccess={() => {
              toast.success("Task added.");
              queryClient.invalidateQueries({ queryKey: ["todos-progress"] });
            }}
            submitLabel="Add task"
            className="max-w-3xl"
          />
        </div>
      </Permission>

      <DataTable
        manual
        data={data}
        columns={columns}
        loading={isLoading || isFetching}
        error={error}
        pageCount={pageCount}
        totalCount={totalCount}
        pagination={pagination}
        sorting={sorting}
        onPaginationChange={setPagination}
        onSortingChange={setSorting}
        onRetry={refetch}
        emptyTitle="No matching tasks"
        emptyDescription={
          "Adjust the filters or add a task for the selected date."
        }
        toolbar={
          <TodoToolbar
            filters={filters}
            setFilters={setFilters}
            clearFilters={resetTodoFilters}
          />
        }
        actions={
          <Permission permission={PERMISSIONS.TODOS_CREATE}>
            <Button
              size="sm"
              onClick={() =>
                document.getElementById("todo-add-form")?.scrollIntoView({
                  behavior: "smooth",
                })
              }
            >
              <Plus className="mr-2 h-4 w-4" />
              Add task
            </Button>
          </Permission>
        }
      />
    </div>
  );
}
