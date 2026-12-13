import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, LoaderCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { taskApi } from "../api";
import type { TaskCreatePayload } from "../types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

function toDuration(days: number, hours: number, minutes: number) {
  return `P${days}DT${hours}H${minutes}M`;
}

export default function TaskCreatePage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [assignedTo, setAssignedTo] = useState("");
  const [days, setDays] = useState(0);
  const [hours, setHours] = useState(0);
  const [minutes, setMinutes] = useState(0);
  const [proposedStart, setProposedStart] = useState("");

  const assigneesQuery = useQuery({
    queryKey: ["task-assignees"],
    queryFn: taskApi.assignees,
  });

  const createMutation = useMutation({
    mutationFn: (payload: TaskCreatePayload) => taskApi.create(payload),
    onSuccess: () => {
      toast.success("Task created successfully.");
      void queryClient.invalidateQueries({ queryKey: ["tasks-list"] });
      navigate("/tasks");
    },
    onError: () =>
      toast.error("Task could not be created. Check the details and try again."),
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!assignedTo || days + hours + minutes === 0 || !proposedStart) return;

    createMutation.mutate({
      title: title.trim(),
      description: description.trim(),
      assigned_to: Number(assignedTo),
      expected_duration: toDuration(days, hours, minutes),
      proposed_start_date: new Date(proposedStart).toISOString(),
    });
  };

  return (
    <div className="container mx-auto space-y-6 py-6">
      <div className="flex flex-col gap-2">
        <Button
          variant="ghost"
          className="w-fit px-0"
          onClick={() => navigate("/tasks")}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to tasks
        </Button>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Create task
        </h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Task details</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="grid gap-5" onSubmit={handleSubmit}>
            <label className="grid gap-2 text-sm font-medium">
              Title
              <Input
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={200}
                required
              />
            </label>

            <label className="grid gap-2 text-sm font-medium">
              Description
              <textarea
                className="min-h-28 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                required
              />
            </label>

            <label className="grid gap-2 text-sm font-medium">
              Assign to
              <select
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={assignedTo}
                onChange={(event) => setAssignedTo(event.target.value)}
                disabled={assigneesQuery.isLoading || assigneesQuery.isError}
                required
              >
                <option value="">
                  {assigneesQuery.isLoading
                    ? "Loading staff..."
                    : "Select a staff member"}
                </option>
                {(assigneesQuery.data ?? []).map((assignee) => (
                  <option key={assignee.id} value={assignee.id}>
                    {assignee.username}
                  </option>
                ))}
              </select>
              {assigneesQuery.isError && (
                <span role="alert" className="font-normal text-destructive">
                  Could not load staff members. Refresh the page and try again.
                </span>
              )}
              {!assigneesQuery.isLoading &&
                !assigneesQuery.isError &&
                assigneesQuery.data?.length === 0 && (
                  <span role="alert" className="font-normal text-destructive">
                    No eligible staff members are available.
                  </span>
                )}
            </label>

            <fieldset className="grid gap-2">
              <legend className="text-sm font-medium">Expected duration</legend>
              <div className="grid grid-cols-3 gap-3">
                <label className="grid gap-1 text-xs text-muted-foreground">
                  Days
                  <Input
                    type="number"
                    min={0}
                    step={1}
                    value={days}
                    onChange={(event) => setDays(Number(event.target.value))}
                    required
                  />
                </label>
                <label className="grid gap-1 text-xs text-muted-foreground">
                  Hours
                  <Input
                    type="number"
                    min={0}
                    max={23}
                    step={1}
                    value={hours}
                    onChange={(event) => setHours(Number(event.target.value))}
                    required
                  />
                </label>
                <label className="grid gap-1 text-xs text-muted-foreground">
                  Minutes
                  <Input
                    type="number"
                    min={0}
                    max={59}
                    step={1}
                    value={minutes}
                    onChange={(event) => setMinutes(Number(event.target.value))}
                    required
                  />
                </label>
              </div>
              {days + hours + minutes === 0 && (
                <span className="text-xs text-muted-foreground">
                  Enter a duration greater than zero.
                </span>
              )}
            </fieldset>

            <label className="grid gap-2 text-sm font-medium">
              Proposed start date
              <Input
                type="datetime-local"
                value={proposedStart}
                onChange={(event) => setProposedStart(event.target.value)}
                required
              />
            </label>

            <div className="flex flex-wrap gap-3">
              <Button
                type="submit"
                disabled={
                  createMutation.isPending ||
                  assigneesQuery.isLoading ||
                  assigneesQuery.isError ||
                  !assigneesQuery.data?.length
                }
              >
                {createMutation.isPending && (
                  <LoaderCircle className="mr-2 size-4 animate-spin" />
                )}
                Create task
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate("/tasks")}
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
