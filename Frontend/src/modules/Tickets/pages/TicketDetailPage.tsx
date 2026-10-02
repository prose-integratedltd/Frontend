import { ArrowLeft } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { API } from "@/api";
import { Permission } from "@/components/auth/Permission";
import { PERMISSIONS } from "@/constants/permissions";

export default function TicketDetailPage() {
  const navigate = useNavigate();
  const { ticketId } = useParams<{ ticketId: string }>();

  const { data: ticket, isLoading } = useQuery({
    queryKey: ["tickets", ticketId],
    queryFn: async () => {
      const { data } = await API.get(`/tickets/${ticketId}/`);
      return data;
    },
    enabled: Boolean(ticketId),
  });

  if (isLoading || !ticket) {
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
          <Button variant="ghost" className="w-fit px-0" onClick={() => navigate("/tickets")}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to tickets
          </Button>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            {ticket.subject || ticket.title || "Ticket"}
          </h1>
          <p className="text-sm text-muted-foreground">Ticket detail view.</p>
        </div>
        <Permission permission={PERMISSIONS.TICKETS_EDIT}>
          <Button variant="outline" onClick={() => navigate(`/tickets/${ticketId}/edit`)}>
            Edit ticket
          </Button>
        </Permission>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Ticket details</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div>
            <p className="text-sm font-medium text-muted-foreground">Status</p>
            <p className="text-sm">{ticket.status || "—"}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Priority</p>
            <p className="text-sm">{ticket.priority || "—"}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
