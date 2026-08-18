import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowUpRight,
  BarChart3,
  Clock3,
  FileText,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { invoiceApi } from "@/modules/Invoices/api";
import type { InvoiceSummaryResponse } from "@/modules/Invoices/types";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export default function InvoiceSummaryPage() {
  const { data, refetch, isFetching } = useQuery<InvoiceSummaryResponse, Error>({
    queryKey: ["invoice-summary"],
    queryFn: () => invoiceApi.summary(),
  });

  const summaryCards = useMemo(
    () => [
      {
        label: "Total invoices",
        value: data?.total_invoices ?? 0,
        icon: FileText,
        detail: "All invoices in the system",
      },
      {
        label: "Draft",
        value: data?.draft_invoices ?? 0,
        icon: Clock3,
        detail: "Invoices still being prepared",
      },
      {
        label: "Submitted",
        value: data?.submitted_invoices ?? 0,
        icon: ArrowUpRight,
        detail: "Invoices sent to clients",
      },
      {
        label: "Revenue",
        value: data ? `₦${Number(data.total_revenue || 0).toLocaleString("en-NG", { maximumFractionDigits: 2 })}` : "₦0.00",
        icon: BarChart3,
        detail: "Combined invoice value",
      },
    ],
    [data],
  );

  const chartData = useMemo(
    () =>
      data?.status_breakdown.map((item) => ({
        name: item.status,
        count: item.count,
      })) ?? [],
    [data],
  );

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Invoice Summary</h1>
          <p className="text-sm text-muted-foreground">
            High-level billing performance and invoice activity across the business.
          </p>
        </div>

        <Button variant="outline" size="sm" onClick={() => refetch()} disabled={isFetching} className="h-9 gap-1.5">
          <RefreshCw className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`} />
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
            <CardTitle>Status breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 16, right: 16, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} />
                  <YAxis tickLine={false} axisLine={false} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#2563eb" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent invoices</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {data?.recent_invoices?.length ? (
              data.recent_invoices.map((invoice) => (
                <div key={invoice.invoice_number} className="rounded-xl border border-border px-4 py-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-medium text-foreground">{invoice.invoice_number}</p>
                    <Badge>{invoice.status}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{invoice.client_name || "Unnamed client"}</p>
                  <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                    <span>{invoice.currency}</span>
                    <span>{Number(invoice.amount || 0).toLocaleString("en-NG", { maximumFractionDigits: 2 })}</span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">No recent invoices available.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
