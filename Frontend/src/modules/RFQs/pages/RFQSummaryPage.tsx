import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { BarChart, Bar, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ArrowUpRight, BarChart3, Clock3, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { rfqApi } from "@/modules/RFQs/api/rfqs.api";
import type { RFQPriorityBreakdown, RFQSummaryResponse } from "@/modules/RFQs/types";

export default function RFQSummaryPage() {
  const { data, refetch, isFetching } = useQuery<RFQSummaryResponse, Error>({
    queryKey: ["rfq-summary"],
    queryFn: () => rfqApi.summary(),
  });

  const summaryCards = useMemo(
    () => [
      {
        label: "Total RFQs",
        value: data?.total_rfqs ?? 0,
        icon: Layers,
        detail: "Requests captured in the system",
      },
      {
        label: "Total quoted",
        value: data?.total_quoted ? `₦${data.total_quoted.toFixed(2)}` : "₦0.00",
        icon: ArrowUpRight,
        detail: "Sum of quoted amounts",
      },
      {
        label: "Overdue",
        value: data?.overdue_count ?? 0,
        icon: Clock3,
        detail: "Draft RFQs past deadline",
      },
      {
        label: "Status groups",
        value: data?.status_breakdown.length ?? 0,
        icon: BarChart3,
        detail: "Distinct RFQ status buckets",
      },
    ],
    [data],
  );

  const chartData = useMemo(
    () =>
      data?.priority_breakdown.map((item: RFQPriorityBreakdown) => ({
        name: item.priority,
        count: item.count,
      })) ?? [],
    [data],
  );

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">RFQ Summary</h1>
          <p className="text-sm text-muted-foreground">High-level metrics, priority trends, and recent RFQ activity.</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => refetch()} disabled={isFetching} className="h-9 gap-1.5">
          Refresh
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((card) => (
          <Card key={card.label}>
            <CardHeader className="flex items-center justify-between gap-4 pb-4">
              <div>
                <CardTitle className="text-sm font-medium text-muted-foreground">{card.label}</CardTitle>
                <p className="mt-2 text-3xl font-semibold text-foreground">{card.value}</p>
              </div>
              <div className="rounded-xl bg-muted p-3 text-muted-foreground">
                <card.icon className="h-6 w-6" />
              </div>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">{card.detail}</CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.5fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Priority breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 16, right: 16, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} />
                  <YAxis tickLine={false} axisLine={false} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#2563eb" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent RFQs</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {data?.recent_rfqs?.length ? (
              data.recent_rfqs.map((rfq) => (
                <div key={rfq.id} className="rounded-xl border border-border px-4 py-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-medium text-foreground">{rfq.rfq_id}</p>
                    <Badge>{rfq.status}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{rfq.title}</p>
                  <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                    <span>{rfq.priority}</span>
                    <span>Due {new Date(rfq.deadline).toLocaleDateString()}</span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">No recent RFQs available.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
