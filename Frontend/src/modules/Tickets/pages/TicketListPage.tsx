import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Plus, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { API } from "@/api";

export default function TicketListPage() {
  const navigate = useNavigate();

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["tickets-list"],
    queryFn: async () => {
      const { data } = await API.get("/tickets/");
      return Array.isArray(data) ? data : data?.results ?? [];
    },
  });

  const items = Array.isArray(data) ? data : [];

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Tickets</h1>
          <p className="text-sm text-muted-foreground">Review tickets, ownership, and support activity.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh
          </Button>
          <Button size="sm" onClick={() => navigate("/tickets/new")}>
            <Plus className="mr-2 h-4 w-4" />
            New ticket
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
        </div>
      ) : isError ? (
        <Card>
          <CardContent className="py-8 text-center text-sm text-muted-foreground">
            Unable to load tickets right now.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {items.map((ticket: any) => (
            <Card key={ticket.id}>
              <CardContent className="flex items-center justify-between py-4">
                <div>
                  <p className="font-medium">{ticket.subject || ticket.title || "Untitled ticket"}</p>
                  <p className="text-sm text-muted-foreground">
                    {ticket.status || ticket.priority || "No details available"}
                  </p>
                </div>
                <Button variant="ghost" size="sm" onClick={() => navigate(`/tickets/${ticket.id}`)}>
                  View
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
