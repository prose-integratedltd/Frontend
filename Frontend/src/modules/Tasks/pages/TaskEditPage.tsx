import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { API } from "@/api";

export default function TaskEditPage() {
  const navigate = useNavigate();
  const { taskId } = useParams<{ taskId: string }>();
  const [form, setForm] = useState({ title: "", description: "", status: "pending" });

  const { data: task, isLoading } = useQuery({
    queryKey: ["tasks", taskId],
    queryFn: async () => {
      const { data } = await API.get(`/tasks/${taskId}/`);
      return data;
    },
    enabled: Boolean(taskId),
  });

  useEffect(() => {
    if (task) {
      setForm({
        title: task.title || task.name || "",
        description: task.description || "",
        status: task.status || "pending",
      });
    }
  }, [task]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await API.patch(`/tasks/${taskId}/`, form);
    navigate(`/tasks/${taskId}`);
  };

  if (isLoading || !task) {
    return (
      <div className="container mx-auto py-6 space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-20 w-full" />
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex flex-col gap-2">
        <Button variant="ghost" className="w-fit px-0" onClick={() => navigate(`/tasks/${taskId}`)}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to task
        </Button>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Edit task</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Task details</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="grid gap-4" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <label className="text-sm font-medium">Title</label>
              <input
                className="w-full rounded-md border border-input bg-background px-3 py-2"
                value={form.title}
                onChange={(event) => setForm({ ...form, title: event.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Description</label>
              <textarea
                className="w-full rounded-md border border-input bg-background px-3 py-2"
                value={form.description}
                onChange={(event) => setForm({ ...form, description: event.target.value })}
                rows={4}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Status</label>
              <select
                className="w-full rounded-md border border-input bg-background px-3 py-2"
                value={form.status}
                onChange={(event) => setForm({ ...form, status: event.target.value })}
              >
                <option value="pending">Pending</option>
                <option value="in_progress">In progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>
            <Button type="submit">Save changes</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
