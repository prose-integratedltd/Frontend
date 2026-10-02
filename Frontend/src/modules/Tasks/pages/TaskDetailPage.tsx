import { ArrowLeft } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { API } from "@/api";
import { Permission } from "@/components/auth/Permission";
import { PERMISSIONS } from "@/constants/permissions";

export default function TaskDetailPage() {
  const navigate = useNavigate();
  const { taskId } = useParams<{ taskId: string }>();

  const { data: task, isLoading } = useQuery({
    queryKey: ["tasks", taskId],
    queryFn: async () => {
      const { data } = await API.get(`/tasks/${taskId}/`);
      return data;
    },
    enabled: Boolean(taskId),
  });

  if (isLoading || !task) {
    return (
      <div className="container mx-auto py-6 space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Button variant="ghost" className="w-fit px-0" onClick={() => navigate("/tasks")}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to tasks
          </Button>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            {task.title || task.name || "Task"}
          </h1>
          <p className="text-sm text-muted-foreground">Task detail view.</p>
        </div>
        <Permission permission={PERMISSIONS.TASKS_EDIT}>
          <Button variant="outline" onClick={() => navigate(`/tasks/${taskId}/edit`)}>
            Edit task
          </Button>
        </Permission>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Task details</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div>
            <p className="text-sm font-medium text-muted-foreground">Description</p>
            <p className="text-sm">{task.description || "—"}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Status</p>
            <p className="text-sm">{task.status || "—"}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
