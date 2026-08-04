import { useMemo, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  RefreshCw,
  Database,
  ClipboardList,
  MapPin,
  ArrowRight,
  Wallet,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AssetsAPI } from "@/modules/Assets/api/assets.api";
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart";

import {
  ResponsiveContainer,
  CartesianGrid,
  Tooltip,
  XAxis,
  YAxis,
  BarChart,
  Bar,
  Cell,
} from "recharts";

export function AssetSummaryPage() {
  const navigate = useNavigate();

  const [params] = useState<Record<string, unknown>>({});

  const { data, refetch, isFetching } = useQuery({
    queryKey: ["asset-summary", params],
    queryFn: () => AssetsAPI.getSummary(params),
    placeholderData: keepPreviousData,
  });

  const cards = useMemo(
    () => [
      {
        label: "Total Assets",
        value: data?.total_assets ?? 0,
        icon: Database,
        detail: "All assets in the system",
        route: "/assets",
      },
      {
        label: "Assigned",
        value: data?.assigned_assets ?? 0,
        icon: ClipboardList,
        detail: "Assets currently assigned",
        route: "/assets?status=Assigned",
      },
      {
        label: "Under Warranty",
        value: data?.under_warranty ?? 0,
        icon: MapPin,
        detail: "Assets still under warranty",
        route: "/assets?underWarranty=true",
      },
      {
        label: "Total Value",
        value: new Intl.NumberFormat("en-NG", {
          style: "currency",
          currency: "NGN",
          maximumFractionDigits: 0,
        }).format(data?.total_value ?? 0),
        icon: Wallet,
        detail: "Sum of purchase costs",
        route: "/assets",
      },
    ],
    [data]
  );

  const statusData = useMemo(
    () =>
      (data?.status_breakdown ?? []).map((item: any) => ({
        name: item.status,
        count: item.count,
      })),
    [data]
  );

  const statusColors: Record<string, string> = {
    Assigned: "hsl(var(--chart-1))",
    Available: "hsl(var(--chart-2))",
    Maintenance: "hsl(var(--chart-3))",
    Retired: "hsl(var(--chart-4))",
    Lost: "hsl(var(--chart-5))",
  };

  return (
    <div className="container mx-auto space-y-6 py-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Asset Summary
          </h1>
          <p className="text-muted-foreground">
            Overview of assets
          </p>
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={isFetching}
            onClick={() => refetch()}
          >
            <RefreshCw
              className={`mr-2 h-4 w-4 ${
                isFetching ? "animate-spin" : ""
              }`}
            />
            Refresh
          </Button>

          <Button onClick={() => navigate("/assets")}>
            View All
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <Card
            key={card.label}
            onClick={() => navigate(card.route)}
            className="
              cursor-pointer
              transition-all
              duration-200
              hover:-translate-y-1
              hover:border-primary
              hover:shadow-lg
            "
          >
            <CardHeader className="flex items-center justify-between pb-4">
              <div>
                <CardTitle className="text-sm text-muted-foreground">
                  {card.label}
                </CardTitle>

                <p className="mt-2 text-3xl font-bold">
                  {card.value}
                </p>
              </div>

              <div className="rounded-xl bg-muted p-3">
                <card.icon className="h-6 w-6 text-muted-foreground" />
              </div>
            </CardHeader>

            <CardContent className="text-sm text-muted-foreground">
              {card.detail}
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.5fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Status Distribution</CardTitle>
          </CardHeader>

          <CardContent>
            <div className="h-80">
              <ChartContainer
                className="h-full"
                config={{
                  Assigned: {
                    label: "Assigned",
                    color: "hsl(var(--chart-1))",
                  },
                  Available: {
                    label: "Available",
                    color: "hsl(var(--chart-2))",
                  },
                  Maintenance: {
                    label: "Maintenance",
                    color: "hsl(var(--chart-3))",
                  },
                  Retired: {
                    label: "Retired",
                    color: "hsl(var(--chart-4))",
                  },
                  Lost: {
                    label: "Lost",
                    color: "hsl(var(--chart-5))",
                  },
                }}
              >
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={statusData}
                    margin={{
                      top: 16,
                      right: 16,
                      left: 0,
                      bottom: 0,
                    }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                    />

                    <XAxis
                      dataKey="name"
                      tickLine={false}
                      axisLine={false}
                    />

                    <YAxis
                      tickLine={false}
                      axisLine={false}
                    />

                    <Tooltip
                      cursor={{
                        fill: "hsl(var(--muted))",
                        opacity: 0.25,
                      }}
                      content={<ChartTooltipContent />}
                    />

                    <Bar
                      dataKey="count"
                      radius={[8, 8, 0, 0]}
                      onClick={(item) =>
                        navigate(
                          `/assets?status=${encodeURIComponent(item.name)}`
                        )
                      }
                    >
                      {statusData.map((entry, index) => (
                        <Cell
                          key={index}
                          fill={
                            statusColors[entry.name] ??
                            "hsl(var(--chart-1))"
                          }
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </ChartContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Maintenance</CardTitle>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("/maintenance")}
            >
              View All
            </Button>
          </CardHeader>

          <CardContent className="space-y-3">
            {data?.recent_maintenance?.length ? (
              data.recent_maintenance.map((m: any) => (
                <div
                  key={m.id}
                  className="
                    rounded-lg
                    border
                    p-4
                    transition-colors
                    hover:bg-muted/40
                  "
                >
                  <div className="flex items-center justify-between">
                    <p className="font-semibold">
                      {m.asset_name}
                    </p>

                    <Badge variant="secondary">
                      {m.completed_date ?? "—"}
                    </Badge>
                  </div>

                  <p className="mt-1 text-sm text-muted-foreground">
                    Asset ID: {m.asset_id}
                  </p>

                  <p className="mt-2 text-sm font-medium">
                    {new Intl.NumberFormat("en-NG", {
                      style: "currency",
                      currency: "NGN",
                    }).format(m.cost ?? 0)}
                  </p>
                </div>
              ))
            ) : (
              <div className="flex h-56 items-center justify-center text-sm text-muted-foreground">
                No recent maintenance found.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default AssetSummaryPage;
