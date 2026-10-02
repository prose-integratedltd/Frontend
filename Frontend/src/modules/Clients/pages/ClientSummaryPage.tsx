import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  Building2,
  BriefcaseBusiness,
  FileText,
  RefreshCw,
  UserRoundCheck,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { clientApi } from "@/modules/Clients/api";

export default function ClientSummaryPage() {
  const navigate = useNavigate();
  const { data, error, isLoading, isFetching, refetch } = useQuery({
    queryKey: ["clients-summary"],
    queryFn: clientApi.summary,
  });

  const summaryCards = useMemo(() => {
    if (!data) return [];

    return [
      {
        label: "Total clients",
        value: data.clients.total,
        detail: "Clients available to your account",
        icon: Building2,
      },
      {
        label: "Active clients",
        value: data.clients.active,
        detail: `${data.clients.inactive} inactive`,
        icon: UserRoundCheck,
      },
      ...(data.jobs
        ? [{
            label: "Total jobs",
            value: data.jobs.total,
            detail: `${data.jobs.active} currently active`,
            icon: BriefcaseBusiness,
          }]
        : []),
      ...(data.invoices
        ? [{
            label: "Invoices",
            value: data.invoices.total,
            detail: `${data.invoices.pending} awaiting completion`,
            icon: FileText,
          }]
        : []),
    ];
  }, [data]);

  const clientActivity = useMemo(
    () =>
      data
        ? [
            { name: "Active", count: data.clients.active },
            { name: "Inactive", count: data.clients.inactive },
          ]
        : [],
    [data],
  );

  return (
    <div className="container mx-auto space-y-6 py-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Client Summary
          </h1>
          <p className="text-sm text-muted-foreground">
            A high-level view of client activity and related operations.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => void refetch()}
          disabled={isFetching}
          className="h-9 gap-1.5"
        >
          <RefreshCw className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {error ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <p className="font-medium text-destructive">
              Unable to load the client summary.
            </p>
            <p className="text-sm text-muted-foreground">{error.message}</p>
            <Button variant="outline" onClick={() => void refetch()}>
              Try again
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {isLoading || !data
              ? Array.from({ length: 4 }, (_, index) => (
                  <Skeleton key={index} className="h-36 rounded-lg" />
                ))
              : summaryCards.map((card) => (
                  <Card key={card.label}>
                    <CardHeader className="flex flex-row items-center justify-between gap-4 pb-3">
                      <div>
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                          {card.label}
                        </CardTitle>
                        <p className="mt-2 text-3xl font-semibold text-foreground">
                          {card.value.toLocaleString()}
                        </p>
                      </div>
                      <div className="rounded-xl bg-muted p-3 text-muted-foreground">
                        <card.icon className="h-6 w-6" aria-hidden="true" />
                      </div>
                    </CardHeader>
                    <CardContent className="text-sm text-muted-foreground">
                      {card.detail}
                    </CardContent>
                  </Card>
                ))}
          </div>

          {data && (
            <div className="grid gap-4 xl:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Client activity</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-72 w-full" role="img" aria-label="Active and inactive client counts">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={clientActivity}
                        margin={{ top: 12, right: 12, left: 0, bottom: 0 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} />
                        <YAxis allowDecimals={false} axisLine={false} tickLine={false} />
                        <Tooltip />
                        <Bar dataKey="count" fill="#0f766e" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              {data.invoices && (
                <Card>
                  <CardHeader>
                    <CardTitle>Invoice value by currency</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {data.invoices.value_by_currency.length ? (
                      data.invoices.value_by_currency.map((row) => (
                        <div
                          key={row.currency}
                          className="flex items-center justify-between gap-4 rounded-lg border px-4 py-3"
                        >
                          <div>
                            <p className="font-medium text-foreground">{row.currency}</p>
                            <p className="text-sm text-muted-foreground">
                              {row.count.toLocaleString()} invoices
                            </p>
                          </div>
                          <p className="font-semibold text-foreground">
                            {row.currency}{" "}
                            {row.total.toLocaleString(undefined, {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                          </p>
                        </div>
                      ))
                    ) : (
                      <p className="py-8 text-center text-sm text-muted-foreground">
                        No invoice activity is available.
                      </p>
                    )}
                  </CardContent>
                </Card>
              )}

              <Card className="xl:col-span-2">
                <CardHeader className="flex flex-row items-center justify-between gap-3">
                  <CardTitle>Recently added clients</CardTitle>
                  <Button
                    type="button"
                    variant="link"
                    className="px-0"
                    onClick={() => navigate("/clients")}
                  >
                    View all clients
                  </Button>
                </CardHeader>
                <CardContent className="space-y-2">
                  {data.recent_clients.length ? (
                    data.recent_clients.map((client) => (
                      <button
                        key={client.id}
                        type="button"
                        onClick={() => navigate(`/clients/${client.id}`)}
                        className="flex w-full items-center justify-between gap-4 rounded-lg border px-4 py-3 text-left transition-colors hover:bg-muted/40"
                      >
                        <span className="min-w-0">
                          <span className="block truncate font-medium text-foreground">
                            {client.client_name}
                          </span>
                          <span className="block truncate text-sm text-muted-foreground">
                            {client.client_email}
                          </span>
                        </span>
                        <span className="flex shrink-0 items-center gap-3">
                          <span className="hidden text-sm text-muted-foreground sm:inline">
                            {new Date(client.created_at).toLocaleDateString()}
                          </span>
                          <Badge variant={client.is_active ? "default" : "secondary"}>
                            {client.is_active ? "Active" : "Inactive"}
                          </Badge>
                        </span>
                      </button>
                    ))
                  ) : (
                    <p className="py-8 text-center text-sm text-muted-foreground">
                      No clients are available yet.
                    </p>
                  )}
                </CardContent>
              </Card>
            </div>
          )}
        </>
      )}
    </div>
  );
}
