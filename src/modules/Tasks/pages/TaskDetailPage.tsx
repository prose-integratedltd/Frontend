import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { taskApi } from "../api";
import { TASK_STATUS_MAP } from "../types";
import { Permission } from "@/components/auth/Permission";
import { PERMISSIONS } from "@/constants/permissions";
import { useAppSelector } from "@/store/hooks";
import { DeleteButton } from "@/components/DeleteButton";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

function formatDate(value: string | null) {
  return value ? new Date(value).toLocaleString() : "Not set";
}

export default function TaskDetailPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { taskId } = useParams<{ taskId: string }>();
  const user = useAppSelector((state) => state.auth.user);

  const taskQuery = useQuery({
    queryKey: ["tasks", taskId],
    queryFn: () => taskApi.get(Number(taskId)),
    enabled: Boolean(taskId),
  });

  const deleteMutation = useMutation({
    mutationFn: () => taskApi.delete(Number(taskId)),
    onSuccess: () => {
      toast.success("Task deleted successfully.");
      void queryClient.invalidateQueries({ queryKey: ["tasks-list"] });
      navigate("/tasks");
    },
    onError: () => toast.error("Task could not be deleted. Try again."),
  });

  if (taskQuery.isLoading) {
    return (
      <div className="container mx-auto space-y-6 py-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (taskQuery.isError || !taskQuery.data) {
    return (
      <div className="container mx-auto space-y-4 py-6">
        <p role="alert" className="text-sm text-destructive">
          Could not load this task. It may have been removed or you may not have
          access.
        </p>
        <Button variant="outline" onClick={() => navigate("/tasks")}>
          <ArrowLeft className="mr-2 size-4" />
          Back to tasks
        </Button>
      </div>
    );
  }

  const task = taskQuery.data;
  const isAssignee = task.assigned_to.id === Number(user?.id);
  const isAssigner = task.assigned_by.id === Number(user?.id);

  return (
    <div className="container mx-auto space-y-6 py-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <Button
            variant="ghost"
            className="w-fit px-0"
            onClick={() => navigate("/tasks")}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to tasks
          </Button>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            {task.title}
          </h1>
          <p className="text-sm text-muted-foreground">
            Created {formatDate(task.created_at)}
          </p>
        </div>
        <span
          className={`inline-flex w-fit items-center rounded-full px-3 py-1 text-sm font-medium ${
            task.status === "COMP"
              ? "bg-green-500/10 text-green-700 dark:text-green-300"
              : "bg-amber-500/10 text-amber-700 dark:text-amber-300"
          }`}
        >
          {TASK_STATUS_MAP[task.status]}
        </span>
      </div>

      {task.is_overdue && task.status !== "COMP" && (
        <div
          role="status"
          className="rounded-md border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
        >
          This task is overdue.
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Task details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <section>
            <h2 className="mb-1 text-sm font-medium text-muted-foreground">
              Description
            </h2>
            <p className="whitespace-pre-line text-sm">
              {task.description || "No description provided."}
            </p>
          </section>

          <div className="grid gap-6 md:grid-cols-2">
            <section className="rounded-lg border bg-muted/30 p-4">
              <h2 className="mb-3 text-sm font-semibold">Assignment</h2>
              <dl className="grid gap-3 text-sm">
                <div>
                  <dt className="text-muted-foreground">Assigned by</dt>
                  <dd className="font-medium">{task.assigned_by.username}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Assigned to</dt>
                  <dd className="font-medium">{task.assigned_to.username}</dd>
                </div>
              </dl>
            </section>

            <section className="rounded-lg border bg-muted/30 p-4">
              <h2 className="mb-3 text-sm font-semibold">Expected timeline</h2>
              <dl className="grid gap-3 text-sm">
                <div>
                  <dt className="text-muted-foreground">Proposed start</dt>
                  <dd className="font-medium">
                    {formatDate(task.proposed_start_date)}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Expected duration</dt>
                  <dd className="font-medium">{task.expected_duration}</dd>
                </div>
              </dl>
            </section>
          </div>

          <section className="rounded-lg border bg-blue-500/5 p-4">
            <h2 className="mb-3 text-sm font-semibold">Actual progress</h2>
            <dl className="grid gap-4 text-sm sm:grid-cols-3">
              <div>
                <dt className="text-muted-foreground">Actual start</dt>
                <dd className="font-medium">
                  {formatDate(task.actual_start_datetime)}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Completed</dt>
                <dd className="font-medium">
                  {formatDate(task.completed_datetime)}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Actual duration</dt>
                <dd className="font-medium">{task.actual_duration || "N/A"}</dd>
              </div>
            </dl>
          </section>
        </CardContent>
      </Card>

      <div className="flex flex-wrap gap-3">
        {isAssignee && (
          <Permission permission={PERMISSIONS.TASKS_EDIT}>
            <Button onClick={() => navigate(`/tasks/${taskId}/edit`)}>
              Update progress
            </Button>
          </Permission>
        )}
        {isAssigner && (
          <Permission permission={PERMISSIONS.TASKS_DELETE}>
            <DeleteButton
              onDelete={() => deleteMutation.mutateAsync()}
              title="Delete task"
              description={`Are you sure you want to delete "${task.title}"? This action cannot be undone.`}
              itemLabel={`task "${task.title}"`}
              disabled={deleteMutation.isPending}
              size="sm"
            />
          </Permission>
        )}
      </div>
    </div>
  );
}
