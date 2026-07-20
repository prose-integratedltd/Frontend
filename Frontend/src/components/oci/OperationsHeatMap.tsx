import React from "react";
import { motion } from "framer-motion";
import { Calendar, AlertCircle } from "lucide-react";
import type { HeatmapElementData } from "./types";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface OperationsHeatMapProps {
  data?: HeatmapElementData[];
  isLoading: boolean;
  error: Error | null;
}

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const HOURS = Array.from({ length: 24 }, (_, i) => `${String(i).padStart(2, "0")}:00`);

export const OperationsHeatMap: React.FC<OperationsHeatMapProps> = ({ data, isLoading, error }) => {
  if (isLoading) return <OperationsHeatMapSkeleton />;
  if (error || !data) return <OperationsHeatMapError message={error?.message} />;

  // Restructure the raw analytical list array into a safe 2D coordinate array dictionary
  const cellMap: { [key: string]: number } = {};
  let maxCount = 1; // Safeguard against divide-by-zero operations

  data.forEach((item) => {
    const key = `${item.day_of_week}-${item.hour}`;
    cellMap[key] = item.job_count;
    if (item.job_count > maxCount) {
      maxCount = item.job_count;
    }
  });

  const getHeatmapColor = (count: number) => {
    if (!count) return "bg-muted/10";
    const intensity = count / maxCount;
    if (intensity > 0.8) return "bg-primary shadow-sm shadow-primary/20 text-primary-foreground";
    if (intensity > 0.5) return "bg-primary/70 text-primary-foreground";
    if (intensity > 0.2) return "bg-primary/40 text-foreground";
    return "bg-primary/20 text-foreground";
  };

  return (
    <Card className="w-full border bg-background/40 backdrop-blur-md shadow-xl flex flex-col h-[320px]">
      <div className="p-4 border-b bg-background/60 flex items-center justify-between shrink-0">
        <div className="flex items-center space-x-2">
          <Calendar className="h-4 w-4 text-muted-foreground" />
          <h2 className="text-sm font-bold tracking-wider uppercase text-foreground">
            Operations Density Heatmap
          </h2>
        </div>
        <div className="flex items-center space-x-2 text-[10px] text-muted-foreground font-mono">
          <span>Low Load</span>
          <div className="w-20 h-2 bg-gradient-to-r from-primary/10 via-primary/50 to-primary rounded" />
          <span>Peak Surge</span>
        </div>
      </div>

      <CardContent className="p-4 grow overflow-x-auto custom-scrollbar flex flex-col justify-between">
        <TooltipProvider delayDuration={50}>
          <div className="min-w-[700px] space-y-1 my-auto">
            {/* Top Hour Headers Row */}
            <div className="flex items-center text-[9px] font-mono text-muted-foreground mb-1">
              <div className="w-10 shrink-0 text-left font-bold font-sans">Timeline</div>
              <div className="grow grid grid-cols-24 gap-0.5 text-center">
                {HOURS.map((h, i) => (
                  <div key={h} className={i % 2 === 0 ? "visible" : "invisible md:visible"}>
                    {i}
                  </div>
                ))}
              </div>
            </div>

            {/* Matrix Core Blocks Grid */}
            {DAYS.map((dayName, dayIdx) => {
              const dowNumber = dayIdx + 1; // Match ISODOW indexing rules (1 = Monday)
              return (
                <div key={dayName} className="flex items-center">
                  <div className="w-10 text-[10px] font-bold text-muted-foreground uppercase font-sans shrink-0">
                    {dayName}
                  </div>
                  <div className="grow grid grid-cols-24 gap-0.5">
                    {Array.from({ length: 24 }).map((_, hourIdx) => {
                      const count = cellMap[`${dowNumber}-${hourIdx}`] || 0;
                      return (
                        <Tooltip key={hourIdx}>
                          <TooltipTrigger asChild>
                            <motion.div
                              whileHover={{ scale: 1.2, zIndex: 10 }}
                              className={`h-5 rounded-sm transition-colors duration-200 cursor-crosshair flex items-center justify-center text-[8px] font-mono select-none font-bold ${getHeatmapColor(
                                count
                              )}`}
                            >
                              {count > 0 ? count : ""}
                            </motion.div>
                          </TooltipTrigger>
                          <TooltipContent className="bg-popover/90 text-popover-foreground text-xs p-2 rounded-lg border">
                            <p className="font-bold">{dayName} at {hourIdx}:00</p>
                            <p className="text-muted-foreground mt-0.5">Allocated Job Count: <span className="font-mono text-foreground font-black">{count}</span></p>
                          </TooltipContent>
                        </Tooltip>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </TooltipProvider>
      </CardContent>
    </Card>
  );
};

const OperationsHeatMapSkeleton: React.FC = () => (
  <Card className="w-full h-[320px] border bg-background/30 flex flex-col">
    <div className="p-4 border-b flex justify-between items-center shrink-0">
      <Skeleton className="h-4 w-44" />
      <Skeleton className="h-3 w-32" />
    </div>
    <CardContent className="p-4 grow flex flex-col justify-between overflow-hidden">
      {Array.from({ length: 7 }).map((_, i) => (
        <div key={i} className="flex items-center space-x-2">
          <Skeleton className="h-4 w-8 rounded" />
          <div className="grow flex space-x-0.5">
            {Array.from({ length: 24 }).map((_, j) => (
              <Skeleton key={j} className="h-5 grow rounded-sm" />
            ))}
          </div>
        </div>
      ))}
    </CardContent>
  </Card>
);

const OperationsHeatMapError: React.FC<{ message?: string }> = ({ message }) => (
  <Card className="w-full h-[320px] border-rose-500/20 bg-rose-500/5 flex flex-col items-center justify-center text-center p-6">
    <AlertCircle className="h-8 w-8 text-rose-500 mb-2" />
    <h4 className="text-xs font-bold uppercase tracking-wider text-rose-500">Density Matrix Failure</h4>
    <p className="text-xs text-muted-foreground mt-1 max-w-sm">
      Could not calculate load density models from database event logs. {message}
    </p>
  </Card>
);