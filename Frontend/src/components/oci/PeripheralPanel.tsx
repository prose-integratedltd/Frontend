import React from "react";
import { motion } from "framer-motion";
import {
  Activity,
  Server,
  CloudSun,
  Sparkles,
  AlertTriangle,
  ShieldCheck,
  Thermometer,
  Wind,
} from "lucide-react";
import type {
  SystemHealthData,
  EnvironmentalMetricsData,
  AIInsightCardData,
} from "./types";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "../ui/skeleton";

interface PeripheralPanelProps {
  systemHealth?: SystemHealthData;
  weather?: EnvironmentalMetricsData;
  traffic?: EnvironmentalMetricsData;
  insights?: AIInsightCardData[];
  isLoading: boolean;
}

export const PeripheralPanel: React.FC<PeripheralPanelProps> = ({
  systemHealth,
  weather,
  traffic,
  insights,
  isLoading,
}) => {
  if (isLoading) return <PeripheralPanelSkeleton />;

  const getStatusColor = (status?: string) => {
    if (status === "HEALTHY" || status === "ONLINE" || status === "OPTIMAL")
      return "text-emerald-500 bg-emerald-500/10 border-emerald-500/20";
    if (status === "DEGRADED" || status === "WARNING")
      return "text-amber-500 bg-amber-500/10 border-amber-500/20";
    return "text-rose-500 bg-rose-500/10 border-rose-500/20";
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full">
      {/* 1. Infrastructure Core Nodes Status */}
      <Card className="border bg-background/40 backdrop-blur-md shadow-xl flex flex-col h-[280px]">
        <div className="p-4 border-b bg-background/60 flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-2">
            <Server className="h-4 w-4 text-muted-foreground" />
            <h3 className="text-xs font-bold tracking-wider uppercase text-foreground">
              Cluster Infrastructure
            </h3>
          </div>
          <span className="text-[10px] font-mono text-muted-foreground">
            {systemHealth?.response_time_ms ?? 0}ms Latency
          </span>
        </div>
        <CardContent className="p-4 grow flex flex-col justify-between font-sans text-xs space-y-2 overflow-y-auto custom-scrollbar">
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground font-medium">
                API Gateway Proxy
              </span>
              <Badge
                variant="outline"
                className={`font-mono text-[10px] ${getStatusColor(systemHealth?.api_gateway)}`}
              >
                {systemHealth?.api_gateway ?? "OFFLINE"}
              </Badge>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground font-medium">
                Database Core Clusters
              </span>
              <Badge
                variant="outline"
                className={`font-mono text-[10px] ${getStatusColor(systemHealth?.database_postgresql)}`}
              >
                {systemHealth?.database_postgresql ?? "OFFLINE"}
              </Badge>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground font-medium">
                Redis Elastic Cache
              </span>
              <Badge
                variant="outline"
                className={`font-mono text-[10px] ${getStatusColor(systemHealth?.cache_redis)}`}
              >
                {systemHealth?.cache_redis ?? "OFFLINE"}
              </Badge>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground font-medium">
                Celery Task Brokers
              </span>
              <Badge
                variant="outline"
                className={`font-mono text-[10px] ${getStatusColor(systemHealth?.celery_workers)}`}
              >
                {systemHealth?.celery_workers ?? "OFFLINE"}
              </Badge>
            </div>
          </div>
          <div className="pt-2 border-t border-border/10 space-y-1">
            <div className="flex justify-between text-[10px] text-muted-foreground">
              <span>Active Background Pools</span>
              <span className="font-mono font-bold text-foreground">
                {systemHealth?.background_workers_active ?? 0} threads
              </span>
            </div>
            <Progress
              value={Math.min(
                ((systemHealth?.background_workers_active ?? 0) / 20) * 100,
                100,
              )}
              className="h-1"
            />
          </div>
        </CardContent>
      </Card>

      {/* 2. Environmental & Supply Routing Context */}
      <Card className="border bg-background/40 backdrop-blur-md shadow-xl flex flex-col h-[280px]">
        <div className="p-4 border-b bg-background/60 flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-2">
            <CloudSun className="h-4 w-4 text-muted-foreground" />
            <h3 className="text-xs font-bold tracking-wider uppercase text-foreground">
              Environmental Intelligence
            </h3>
          </div>
          <Badge
            variant="outline"
            className={`font-mono text-[10px] ${getStatusColor(traffic?.status)}`}
          >
            {traffic?.status ?? "STABLE"}
          </Badge>
        </div>
        <CardContent className="p-4 grow flex flex-col justify-between text-xs space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <div className="p-2 border rounded-xl bg-background/20 flex items-center space-x-2">
              <Thermometer className="h-4 w-4 text-amber-500" />
              <div>
                <p className="text-[10px] font-bold text-muted-foreground uppercase">
                  Thermal Index
                </p>
                <p className="font-mono font-bold">
                  {weather?.temperature_celsius ?? 0}°C
                </p>
              </div>
            </div>
            <div className="p-2 border rounded-xl bg-background/20 flex items-center space-x-2">
              <Wind className="h-4 w-4 text-blue-400" />
              <div>
                <p className="text-[10px] font-bold text-muted-foreground uppercase">
                  Wind Vector
                </p>
                <p className="font-mono font-bold">
                  {weather?.wind_speed_kmh ?? 0} km/h
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-2 border-t border-border/10 pt-2">
            <div className="flex justify-between items-center text-[11px]">
              <span className="text-muted-foreground font-medium">
                Active Port Bottlenecks
              </span>
              <span className="font-mono font-black text-rose-500">
                {traffic?.active_bottlenecks ?? 0} Nodes
              </span>
            </div>
            <div className="flex justify-between items-center text-[11px]">
              <span className="text-muted-foreground font-medium">
                Induced Transit Delays
              </span>
              <span className="font-mono font-bold text-foreground">
                +{traffic?.average_delay_minutes ?? 0} mins avg
              </span>
            </div>
            <p className="text-[10px] text-muted-foreground italic leading-tight pt-1">
              {traffic?.incident_report ??
                "No structural anomalies detected on global transit corridors."}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* 3. AI Insights Panel */}
      <Card className="border bg-background/40 backdrop-blur-md shadow-xl flex flex-col h-[280px]">
        <div className="p-4 border-b bg-background/60 flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-2">
            <Sparkles className="h-4 w-4 text-muted-foreground" />
            <h3 className="text-xs font-bold tracking-wider uppercase text-foreground">
              AI Generative Insights
            </h3>
          </div>
          <span className="text-[10px] font-mono text-cyan-400 font-bold animate-pulse">
            Live Inference
          </span>
        </div>
        <CardContent className="p-4 grow overflow-y-auto custom-scrollbar space-y-2.5">
          {insights && insights.length > 0 ? (
            insights.map((insight) => (
              <motion.div
                key={insight.id}
                whileHover={{ x: 2 }}
                className="p-2.5 rounded-xl border bg-background/60 space-y-1 shadow-sm border-l-2 border-l-cyan-500"
              >
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400">
                    {insight.category}
                  </span>
                  <span className="text-[9px] font-mono font-bold px-1 rounded bg-cyan-500/10 text-cyan-400">
                    Conf: {Math.round(insight.confidence_score * 100)}%
                  </span>
                </div>
                <h5 className="text-xs font-bold text-foreground leading-snug">
                  {insight.title}
                </h5>
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  {insight.description}
                </p>
              </motion.div>
            ))
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center text-muted-foreground space-y-1">
              <ShieldCheck className="h-5 w-5 opacity-40" />
              <p className="text-[11px] font-medium">
                No reactive pattern warnings generated.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

const PeripheralPanelSkeleton: React.FC = () => (
  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full">
    {Array.from({ length: 3 }).map((_, i) => (
      <Card key={i} className="h-[280px] bg-background/30 border-dashed">
        <div className="p-4 border-b">
          <Skeleton className="h-4 w-32" />
        </div>
        <div className="p-4 space-y-3">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      </Card>
    ))}
  </div>
);
