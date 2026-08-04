import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { API } from "@/api";

export default function TicketEditPage() {
  const navigate = useNavigate();
  const { ticketId } = useParams<{ ticketId: string }>();
  const [form, setForm] = useState({ subject: "", status: "open", priority: "medium" });

  const { data: ticket, isLoading } = useQuery({
    queryKey: ["tickets", ticketId],
    queryFn: async () => {
      const { data } = await API.get(`/tickets/${ticketId}/`);
      return data;
    },
    enabled: Boolean(ticketId),
  });

  useEffect(() => {
    if (ticket) {
      setForm({
        subject: ticket.subject || ticket.title || "",
        status: ticket.status || "open",
        priority: ticket.priority || "medium",
      });
    }
  }, [ticket]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await API.patch(`/tickets/${ticketId}/`, form);
    navigate(`/tickets/${ticketId}`);
  };

  if (isLoading || !ticket) {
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
        <Button variant="ghost" className="w-fit px-0" onClick={() => navigate(`/tickets/${ticketId}`)}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to ticket
        </Button>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Edit ticket</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Ticket details</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="grid gap-4" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <label className="text-sm font-medium">Subject</label>
              <input
                className="w-full rounded-md border border-input bg-background px-3 py-2"
                value={form.subject}
                onChange={(event) => setForm({ ...form, subject: event.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Status</label>
              <select
                className="w-full rounded-md border border-input bg-background px-3 py-2"
                value={form.status}
                onChange={(event) => setForm({ ...form, status: event.target.value })}
              >
                <option value="open">Open</option>
                <option value="closed">Closed</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Priority</label>
              <select
                className="w-full rounded-md border border-input bg-background px-3 py-2"
                value={form.priority}
                onChange={(event) => setForm({ ...form, priority: event.target.value })}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            <Button type="submit">Save changes</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
