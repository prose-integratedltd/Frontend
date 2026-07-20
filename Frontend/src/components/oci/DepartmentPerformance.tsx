import React from "react";
import { motion } from "framer-motion";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { BarChart3, AlertCircle, TrendingUp, CheckCircle, Clock } from "lucide-react";
import type { DepartmentPerformanceData } from "./types";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

interface DepartmentPerformanceProps {
  data?: DepartmentPerformanceData[];
  isLoading: boolean;
  error: Error | null;
}

// Maps department_id to readable corporate divisions
const getDepartmentMetadata = (id: number | null) => {
  switch (id) {
    case 1:
      return { name: "Sea Clearing", color: "#3b82f6" };
    case 2:
      return { name: "Air Clearing", color: "#06b6d4" };
    case 3:
      return { name: "Land Transport", color: "#f59e0b" };
    case 4:
      return { name: "Warehousing", color: "#10b981" };
    case 5:
      return { name: "Finance & Admin", color: "#a855f7" };
    default:
      return { name: `Division ${id || "Global"}`, color: "#64748b" };
  }
};

export const DepartmentPerformance: React.FC<DepartmentPerformanceProps> = ({ data, isLoading, error }) => {
  if (isLoading) return <DepartmentPerformanceSkeleton />;
  if (error || !data) return <DepartmentPerformanceError message={error?.message} />;

  // Enrich backend department_id references with metadata names
  const enrichedData = data.map((item) => {
    const meta = getDepartmentMetadata(item.department_id);
    const total = item.total_jobs || 1;
    const efficiency = Math.min(Math.round((item.completed_jobs / total) * 100), 100);
    return {
      ...item,
      departmentName: meta.name,
      fillColor: meta.color,
      efficiency,
    };
  });

  return (
    <Card className="w-full border bg-background/40 backdrop-blur-md shadow-xl flex flex-col h-[350px]">
      <div className="p-4 border-b bg-background/60 flex items-center justify-between shrink-0">
        <div className="flex items-center space-x-2">
          <BarChart3 className="h-4 w-4 text-muted-foreground" />
          <h2 className="text-sm font-bold tracking-wider uppercase text-foreground">
            Department Performance Metric Hub
          </h2>
        </div>
        <div className="flex items-center space-x-1.5 text-xs text-emerald-500 font-bold font-mono">
          <TrendingUp className="h-3.5 w-3.5" />
          <span>Real-time Efficiency Matrix</span>
        </div>
      </div>

      <CardContent className="p-4 grow flex flex-col justify-between">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full items-center">
          {/* Main Visual Recharts Section */}
          <div className="lg:col-span-2 h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={enrichedData}
                layout="vertical"
                margin={{ top: 5, right: 10, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={false} />
                <XAxis type="number" stroke="#64748b" fontSize={10} tickLine={false} />
                <YAxis
                  dataKey="departmentName"
                  type="category"
                  stroke="#64748b"
                  fontSize={10}
                  tickLine={false}
                  width={90}
                />
                <Tooltip
                  cursor={{ fill: "rgba(255, 255, 255, 0.03)" }}
                  contentStyle={{
                    backgroundColor: "hsl(var(--popover))",
                    borderColor: "hsl(var(--border))",
                    borderRadius: "8px",
                  }}
                  labelClassName="text-xs font-bold text-foreground"
                  itemStyle={{ fontSize: "11px" }}
                />
                <Legend iconSize={8} wrapperStyle={{ fontSize: "10px", marginTop: "10px" }} />
                <Bar name="Completed Workloads" dataKey="completed_jobs" fill="#10b981" radius={[0, 4, 4, 0]} barSize={12} />
                <Bar name="Pending Backlog" dataKey="pending_jobs" fill="#f59e0b" radius={[0, 4, 4, 0]} barSize={12} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Speed / Efficiency KPI Panel */}
          <div className="space-y-3">
            <h4 className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground border-b border-border/10 pb-1.5">
              Throughput & Run-times
            </h4>
            {enrichedData.slice(0, 3).map((dept) => (
              <div key={dept.department_id} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-muted-foreground truncate">{dept.departmentName}</span>
                  <span className="font-bold font-mono">{dept.efficiency}% Eff</span>
                </div>
                {/* Visual Progress Bar */}
                <div className="h-1.5 w-full bg-muted/20 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${dept.efficiency}%` }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className="h-full rounded-full"
                    style={{ backgroundColor: dept.fillColor }}
                  />
                </div>
                <div className="flex items-center text-[9px] text-muted-foreground/80 space-x-2">
                  <span className="flex items-center"><CheckCircle className="h-2.5 w-2.5 text-emerald-500 mr-1" />{dept.completed_jobs} done</span>
                  <span className="flex items-center">
                    <Clock className="h-2.5 w-2.5 text-cyan-500 mr-1" />
                    {dept.avg_duration_hours ? `${dept.avg_duration_hours.toFixed(1)}h avg` : "N/A"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

const DepartmentPerformanceSkeleton: React.FC = () => (
  <Card className="w-full h-[350px] border bg-background/30 flex flex-col">
    <div className="p-4 border-b flex justify-between items-center shrink-0">
      <Skeleton className="h-4 w-48" />
      <Skeleton className="h-4 w-28" />
    </div>
    <CardContent className="p-4 grow grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">
      <div className="lg:col-span-2 space-y-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-8 w-full" />
        ))}
      </div>
      <div className="space-y-6">
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
      </div>
    </CardContent>
  </Card>
);

const DepartmentPerformanceError: React.FC<{ message?: string }> = ({ message }) => (
  <Card className="w-full h-[350px] border-rose-500/20 bg-rose-500/5 flex flex-col items-center justify-center text-center p-6">
    <AlertCircle className="h-8 w-8 text-rose-500 mb-2" />
    <h4 className="text-xs font-bold uppercase tracking-wider text-rose-500">Performance Assessment Interrupted</h4>
    <p className="text-xs text-muted-foreground mt-1 max-w-sm">
      We encountered a processing failure compiling departmental load balances. {message}
    </p>
  </Card>
);