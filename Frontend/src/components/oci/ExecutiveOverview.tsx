import { motion } from "framer-motion";
import { ArrowUpRight, ArrowDownRight, Activity, ShieldAlert, Truck, DollarSign, Users, Layers } from "lucide-react";
import { AreaChart, Area, ResponsiveContainer } from "recharts";
import type { ExecutiveSummaryData } from "./types";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

interface ExecutiveOverviewProps {
  data?: ExecutiveSummaryData;
  isLoading: boolean;
  error: Error | null;
}

// Generate static, light background data structures for sparklines
const generateSparklineData = (baseVal: number) => [
  { v: baseVal * 0.9 },
  { v: baseVal * 0.95 },
  { v: baseVal * 0.92 },
  { v: baseVal * 1.05 },
  { v: baseVal * 0.98 },
  { v: baseVal * 1.02 },
  { v: baseVal },
];

export const ExecutiveOverview: React.FC<ExecutiveOverviewProps> = ({ data, isLoading, error }) => {
  if (isLoading) return <ExecutiveOverviewSkeleton />;
  if (error || !data) return <ExecutiveOverviewError message={error?.message} />;

  const formatCurrency = (val: number) => 
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(val);

  const kpis = [
    {
      title: "Total Job Matrix Volume",
      value: data.total_jobs.toLocaleString(),
      subtext: `${data.open_jobs} Active Pipeline`,
      icon: Layers,
      trend: `${data.growth_percentage}%`,
      isPositive: data.growth_percentage >= 0,
      sparkData: generateSparklineData(data.total_jobs),
      color: "from-blue-500/20 to-indigo-500/20",
      border: "border-blue-500/30"
    },
    {
      title: "SLA Operational Compliance",
      value: `${data.sla_compliance_percentage}%`,
      subtext: "Target threshold: 95.0%",
      icon: ShieldAlert,
      trend: "Live Tracking",
      isPositive: data.sla_compliance_percentage >= 95,
      sparkData: generateSparklineData(data.sla_compliance_percentage),
      color: data.sla_compliance_percentage >= 95 ? "from-emerald-500/20 to-teal-500/20" : "from-amber-500/20 to-rose-500/20",
      border: data.sla_compliance_percentage >= 95 ? "border-emerald-500/30" : "border-rose-500/30"
    },
    {
      title: "Gross Recognized Revenue",
      value: formatCurrency(data.revenue_usd),
      subtext: `${formatCurrency(data.outstanding_invoices_usd)} Outstanding`,
      icon: DollarSign,
      trend: "+12.4% MoM",
      isPositive: true,
      sparkData: generateSparklineData(data.revenue_usd),
      color: "from-purple-500/20 to-pink-500/20",
      border: "border-purple-500/30"
    },
    {
      title: "Active Asset Deployment",
      value: `${data.fleet_utilization_pct}%`,
      subtext: `WH Space: ${data.warehouse_capacity_occupied_pct}%`,
      icon: Truck,
      trend: `${data.employees_active_count} Operators`,
      isPositive: true,
      sparkData: generateSparklineData(data.fleet_utilization_pct),
      color: "from-cyan-500/20 to-blue-500/20",
      border: "border-cyan-500/30"
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 w-full">
      {kpis.map((kpi, idx) => {
        const IconComponent = kpi.icon;
        return (
          <motion.div
            key={kpi.title}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: idx * 0.08 }}
            whileHover={{ scale: 1.015, y: -2 }}
          >
            <Card className={`relative overflow-hidden border bg-background/40 backdrop-blur-md shadow-lg ${kpi.border} transition-all duration-300`}>
              <div className={`absolute inset-0 bg-gradient-to-br ${kpi.color} opacity-30 pointer-events-none`} />
              <CardContent className="p-5 flex flex-col justify-between h-40 relative z-10">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{kpi.title}</p>
                    <h3 className="text-3xl font-black tracking-tight font-mono">{kpi.value}</h3>
                  </div>
                  <div className="p-2.5 rounded-xl bg-background/80 border shadow-inner text-foreground">
                    <IconComponent className="h-5 w-5 stroke-[2]" />
                  </div>
                </div>

                <div className="absolute bottom-0 left-0 right-0 h-12 overflow-hidden pointer-events-none opacity-40">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={kpi.sparkData} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id={`sparkGrad-${idx}`} x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="currentColor" stopOpacity={0.4} />
                          <stop offset="95%" stopColor="currentColor" stopOpacity={0.0} />
                        </linearGradient>
                      </defs>
                      <Area
                        type="monotone"
                        dataKey="v"
                        stroke="currentColor"
                        strokeWidth={1.5}
                        fill={`url(#sparkGrad-${idx})`}
                        dot={false}
                        className="text-foreground"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                <div className="flex items-center justify-between text-xs mt-auto z-20 bg-background/20 backdrop-blur-[2px] p-1 rounded">
                  <span className="text-muted-foreground font-medium">{kpi.subtext}</span>
                  <div className={`flex items-center font-bold font-mono px-1.5 py-0.5 rounded-full bg-background/60 border border-border ${kpi.isPositive ? "text-emerald-500" : "text-rose-500"}`}>
                    {kpi.isPositive ? <ArrowUpRight className="h-3 w-3 mr-0.5" /> : <ArrowDownRight className="h-3 w-3 mr-0.5" />}
                    {kpi.trend}
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        );
      })}
    </div>
  );
};

const ExecutiveOverviewSkeleton: React.FC = () => (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 w-full">
    {Array.from({ length: 4 }).map((_, i) => (
      <Card key={i} className="h-40 bg-background/30 border-dashed border-muted/50">
        <CardContent className="p-5 flex flex-col justify-between h-full">
          <div className="flex justify-between items-start">
            <div className="space-y-2 w-2/3">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-8 w-32" />
            </div>
            <Skeleton className="h-10 w-10 rounded-xl" />
          </div>
          <Skeleton className="h-4 w-full" />
        </CardContent>
      </Card>
    ))}
  </div>
);

const ExecutiveOverviewError: React.FC<{ message?: string }> = ({ message }) => (
  <Card className="w-full border-rose-500/30 bg-rose-500/5 backdrop-blur-md">
    <CardContent className="p-6 flex flex-col items-center justify-center text-center space-y-2">
      <div className="p-3 rounded-full bg-rose-500/10 text-rose-500">
        <Activity className="h-6 w-6 animate-pulse" />
      </div>
      <h4 className="text-sm font-bold text-rose-500 uppercase tracking-wider">Telemetry Acquisition Fault</h4>
      <p className="text-xs text-muted-foreground max-w-md">
        Failed to pull critical real-time KPIs from the primary selectors module. {message || "Check network cluster sockets."}
      </p>
    </CardContent>
  </Card>
);