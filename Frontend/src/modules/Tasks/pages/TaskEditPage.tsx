import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, LoaderCircle } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { taskApi } from "../api";
import type { Task, TaskStatus, TaskUpdatePayload } from "../types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

function toLocalDateTime(value: string | null) {
  if (!value) return "";
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 16);
}

function toIsoDateTime(value: string) {
  return value ? new Date(value).toISOString() : null;
}

export default function TaskEditPage() {
  const navigate = useNavigate();
  const { taskId } = useParams<{ taskId: string }>();

  const taskQuery = useQuery({
    queryKey: ["tasks", taskId],
    queryFn: () => taskApi.get(Number(taskId)),
    enabled: Boolean(taskId),
  });

  if (taskQuery.isLoading) {
    return (
      <div className="container mx-auto space-y-6 py-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  if (taskQuery.isError || !taskQuery.data || !taskId) {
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

  return <TaskProgressForm task={taskQuery.data} taskId={taskId} />;
}

function TaskProgressForm({ task, taskId }: { task: Task; taskId: string }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<TaskStatus>(task.status);
  const [actualStart, setActualStart] = useState(() =>
    toLocalDateTime(task.actual_start_datetime),
  );
  const [completedAt, setCompletedAt] = useState(() =>
    toLocalDateTime(task.completed_datetime),
  );
  const [formError, setFormError] = useState("");

  const updateMutation = useMutation({
    mutationFn: (payload: TaskUpdatePayload) =>
      taskApi.update(Number(taskId), payload),
    onSuccess: (updatedTask) => {
      toast.success("Task progress updated.");
      void queryClient.invalidateQueries({ queryKey: ["tasks-list"] });
      void queryClient.setQueryData(["tasks", taskId], updatedTask);
      navigate(`/tasks/${taskId}`);
    },
    onError: () =>
      toast.error(
        "Task progress could not be updated. Check the details and try again.",
      ),
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const startDate = actualStart ? new Date(actualStart) : null;
    const completionDate = completedAt ? new Date(completedAt) : null;

    if (status === "INPROG" && !startDate) {
      setFormError("Enter the actual start date to mark this task in progress.");
      return;
    }
    if (status === "COMP" && (!startDate || !completionDate)) {
      setFormError(
        "Completed tasks need both an actual start and completion date.",
      );
      return;
    }
    if (startDate && completionDate && completionDate < startDate) {
      setFormError(
        "Completion date cannot be before the actual start date.",
      );
      return;
    }

    setFormError("");
    updateMutation.mutate({
      status,
      actual_start_datetime: toIsoDateTime(actualStart),
      completed_datetime: toIsoDateTime(completedAt),
    });
  };

  return (
    <div className="container mx-auto space-y-6 py-6">
      <div className="flex flex-col gap-2">
        <Button
          variant="ghost"
          className="w-fit px-0"
          onClick={() => navigate(`/tasks/${taskId}`)}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to task
        </Button>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Update task progress
        </h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{task.title}</CardTitle>
          <p className="text-sm text-muted-foreground">{task.description}</p>
        </CardHeader>
        <CardContent>
          <div className="mb-6 grid gap-4 rounded-lg border bg-muted/30 p-4 text-sm sm:grid-cols-2">
            <div>
              <p className="text-muted-foreground">Proposed start</p>
              <p className="font-medium">
                {new Date(task.proposed_start_date).toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Expected duration</p>
              <p className="font-medium">{task.expected_duration}</p>
            </div>
          </div>

          <form className="grid gap-5" onSubmit={handleSubmit}>
            <label className="grid gap-2 text-sm font-medium">
              Status
              <select
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={status}
                onChange={(event) =>
                  setStatus(event.target.value as TaskStatus)
                }
              >
                <option value="ASSGND">Assigned</option>
                <option value="ACK">Acknowledged</option>
                <option value="INPROG">In progress</option>
                <option value="COMP">Completed</option>
              </select>
            </label>

            <label className="grid gap-2 text-sm font-medium">
              Actual start date and time
              <Input
                type="datetime-local"
                value={actualStart}
                onChange={(event) => setActualStart(event.target.value)}
              />
            </label>

            <label className="grid gap-2 text-sm font-medium">
              Completed date and time
              <Input
                type="datetime-local"
                value={completedAt}
                onChange={(event) => setCompletedAt(event.target.value)}
              />
            </label>

            {task.actual_duration && (
              <div className="rounded-md border border-green-500/30 bg-green-500/5 p-4">
                <p className="text-sm text-muted-foreground">Actual duration</p>
                <p className="font-medium">{task.actual_duration}</p>
              </div>
            )}

            {formError && (
              <p role="alert" className="text-sm text-destructive">
                {formError}
              </p>
            )}

            <div className="flex flex-wrap gap-3 border-t pt-4">
              <Button type="submit" disabled={updateMutation.isPending}>
                {updateMutation.isPending && (
                  <LoaderCircle className="mr-2 size-4 animate-spin" />
                )}
                Update progress
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate(`/tasks/${taskId}`)}
              >
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
