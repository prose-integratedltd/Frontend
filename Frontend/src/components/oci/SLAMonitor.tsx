import React from "react";
import { RadialBarChart, RadialBar, ResponsiveContainer, PolarAngleAxis } from "recharts";
import { ShieldAlert, AlertTriangle, CheckCircle2, Clock } from "lucide-react";
import type { SLAMetricsData } from "./types";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

interface SLAMonitorProps {
  data?: SLAMetricsData;
  isLoading: boolean;
  error: Error | null;
}

export const SLAMonitor: React.FC<SLAMonitorProps> = ({ data, isLoading, error }) => {
  if (isLoading) return <SLAMonitorSkeleton />;
  if (error || !data) return <SLAMonitorError message={error?.message} />;

  const compliance = data.sla_compliance_percentage;
  
  // Format data for RadialBarChart gauge rendering
  const chartData = [{ name: "SLA", value: compliance, fill: "currentColor" }];

  const getGaugeColorClass = (val: number) => {
    if (val >= 95) return "text-emerald-500";
    if (val >= 85) return "text-amber-500";
    return "text-rose-500";
  };

  return (
    <Card className="w-full border bg-background/40 backdrop-blur-md shadow-xl flex flex-col h-[320px]">
      <div className="p-4 border-b bg-background/60 flex items-center justify-between shrink-0">
        <div className="flex items-center space-x-2">
          <ShieldAlert className="h-4 w-4 text-muted-foreground" />
          <h2 className="text-sm font-bold tracking-wider uppercase text-foreground">
            SLA Compliance Monitor
          </h2>
        </div>
        <span className="text-[10px] font-mono uppercase bg-muted px-1.5 py-0.5 rounded text-muted-foreground font-semibold">
          Real-time Gauge
        </span>
      </div>

      <CardContent className="p-4 grow flex flex-col justify-between">
        <div className="grid grid-cols-5 gap-4 h-full items-center">
          {/* Circular Gauge Representation */}
          <div className="col-span-2 flex flex-col items-center justify-center relative h-full">
            <div className="w-28 h-28 relative">
              <ResponsiveContainer width="100%" height="100%">
                <RadialBarChart
                  cx="50%"
                  cy="50%"
                  innerRadius="80%"
                  outerRadius="100%"
                  barSize={10}
                  data={chartData}
                  startAngle={90}
                  endAngle={-270}
                >
                  <PolarAngleAxis
                    type="number"
                    domain={[0, 100]}
                    angleAxisId={0}
                    tick={false}
                  />
                  <RadialBar
                    background={{ fill: "rgba(255, 255, 255, 0.05)" }}
                    dataKey="value"
                    cornerRadius={5}
                    className={getGaugeColorClass(compliance)}
                  />
                </RadialBarChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-2xl font-black font-mono tracking-tight">{compliance}%</span>
                <span className="text-[9px] uppercase font-bold text-muted-foreground">Compliance</span>
              </div>
            </div>
          </div>

          {/* SLA Breakdown Lists */}
          <div className="col-span-3 space-y-3">
            <div className="flex items-center justify-between border-b border-border/10 pb-2">
              <div className="flex items-center space-x-2">
                <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-500">
                  <CheckCircle2 className="h-4 w-4" />
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wide">Evaluated</span>
                  <span className="text-xs font-semibold text-foreground">Total Systems Tracked</span>
                </div>
              </div>
              <span className="text-sm font-black font-mono">{data.total_jobs_evaluated}</span>
            </div>

            <div className="flex items-center justify-between border-b border-border/10 pb-2">
              <div className="flex items-center space-x-2">
                <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-500">
                  <Clock className="h-4 w-4" />
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wide">Approaching</span>
                  <span className="text-xs font-semibold text-foreground">SLA Window (80%+)</span>
                </div>
              </div>
              <span className="text-sm font-black font-mono text-amber-500">{data.jobs_approaching}</span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="p-1.5 rounded-lg bg-rose-500/10 text-rose-500">
                  <AlertTriangle className="h-4 w-4" />
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wide">Breached</span>
                  <span className="text-xs font-semibold text-foreground">Deadlines Missed</span>
                </div>
              </div>
              <span className="text-sm font-black font-mono text-rose-500">{data.jobs_breached}</span>
            </div>
          </div>
        </div>

        <div className="text-[10px] text-muted-foreground text-center bg-background/20 rounded py-1 px-2 mt-2">
          SLA matrices calculate standard limits dynamically per cargo workflow classification.
        </div>
      </CardContent>
    </Card>
  );
};

const SLAMonitorSkeleton: React.FC = () => (
  <Card className="w-full h-[320px] border bg-background/30 flex flex-col">
    <div className="p-4 border-b flex justify-between items-center shrink-0">
      <Skeleton className="h-4 w-36" />
      <Skeleton className="h-3 w-16" />
    </div>
    <CardContent className="p-4 grow flex items-center justify-center space-x-6">
      <Skeleton className="h-28 w-28 rounded-full" />
      <div className="space-y-4 flex-1">
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-8 w-full" />
      </div>
    </CardContent>
  </Card>
);

const SLAMonitorError: React.FC<{ message?: string }> = ({ message }) => (
  <Card className="w-full h-[320px] border-rose-500/20 bg-rose-500/5 flex flex-col items-center justify-center text-center p-6">
    <ShieldAlert className="h-8 w-8 text-rose-500 mb-2" />
    <h4 className="text-xs font-bold uppercase tracking-wider text-rose-500">SLA Watchdog Inoperative</h4>
    <p className="text-xs text-muted-foreground mt-1 max-w-sm">
      Unable to evaluate service standard runtimes against background baselines. {message}
    </p>
  </Card>
);