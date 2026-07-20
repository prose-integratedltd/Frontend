import React from "react";
import { motion } from "framer-motion";
import { ChevronRight, Clock, AlertTriangle, Layers } from "lucide-react";
import type { PipelineStageData } from "./types";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

interface OperationsPipelineProps {
  data?: PipelineStageData[];
  isLoading: boolean;
  error: Error | null;
  selectedStage: string | null;
  onStageSelect: (stage: string | null) => void;
}

export const OperationsPipeline: React.FC<OperationsPipelineProps> = ({
  data,
  isLoading,
  error,
  selectedStage,
  onStageSelect,
}) => {
  if (isLoading) return <OperationsPipelineSkeleton />;
  if (error || !data)
    return <OperationsPipelineError message={error?.message} />;

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.05 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, x: -10 },
    show: {
      opacity: 1,
      x: 0,
      transition: { type: "spring", stiffness: 300, damping: 25 },
    },
  };

  return (
    <Card className="w-full border bg-background/40 backdrop-blur-md shadow-xl overflow-hidden">
      <div className="p-4 border-b bg-background/60 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Layers className="h-4 w-4 text-muted-foreground" />
          <h2 className="text-sm font-bold tracking-wider uppercase text-foreground">
            Live Operations Pipeline
          </h2>
        </div>
        <span className="text-xs text-muted-foreground font-mono">
          Interactive Kanban Overview
        </span>
      </div>
      <CardContent className="p-4 overflow-x-auto custom-scrollbar">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="flex items-center space-x-3 min-w-[1200px] pb-2"
        >
          {data.map((stage, idx) => {
            const isSelected = selectedStage === stage.stage;
            const hasDelays = stage.delayed_jobs > 0;

            return (
              <React.Fragment key={stage.stage}>
                <motion.div
                  variants={itemVariants}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => onStageSelect(isSelected ? null : stage.stage)}
                  className={`flex-1 min-w-[140px] cursor-pointer rounded-xl border p-3 transition-all duration-300 relative overflow-hidden ${
                    isSelected
                      ? "bg-foreground text-background border-foreground shadow-lg shadow-foreground/10"
                      : "bg-background/60 hover:bg-background/90 text-foreground border-border"
                  }`}
                >
                  {hasDelays && !isSelected && (
                    <div className="absolute top-0 left-0 right-0 h-[3px] bg-rose-500 animate-pulse" />
                  )}

                  <div className="flex flex-col h-24 justify-between">
                    <div>
                      <h4
                        className={`text-xs font-bold truncate tracking-wide uppercase ${
                          isSelected
                            ? "text-background/80"
                            : "text-muted-foreground"
                        }`}
                      >
                        {stage.display_name}
                      </h4>
                      <div className="text-2xl font-black font-mono mt-1">
                        {stage.job_count.toLocaleString()}
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[10px] mt-2 border-t pt-2 border-border/10">
                      <div className="flex items-center space-x-1 font-mono">
                        <Clock className="h-3 w-3 opacity-60" />
                        <span>{stage.average_time_hours}h</span>
                      </div>

                      {hasDelays && (
                        <div
                          className={`flex items-center space-x-0.5 font-bold font-mono px-1 rounded ${
                            isSelected
                              ? "bg-background/20 text-rose-300"
                              : "bg-rose-500/10 text-rose-500"
                          }`}
                        >
                          <AlertTriangle className="h-2.5 w-2.5" />
                          <span>{stage.delayed_jobs}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>

                {idx < data.length - 1 && (
                  <ChevronRight className="h-4 w-4 text-muted-foreground/40 shrink-0" />
                )}
              </React.Fragment>
            );
          })}
        </motion.div>
      </CardContent>
    </Card>
  );
};

const OperationsPipelineSkeleton: React.FC = () => (
  <Card className="w-full border bg-background/30">
    <div className="p-4 border-b flex justify-between items-center">
      <Skeleton className="h-4 w-40" />
      <Skeleton className="h-3 w-20" />
    </div>
    <CardContent className="p-4 flex items-center space-x-4 overflow-hidden">
      {Array.from({ length: 8 }).map((_, i) => (
        <React.Fragment key={i}>
          <Skeleton className="h-28 flex-1 min-w-[140px] rounded-xl" />
          {i < 7 && <Skeleton className="h-4 w-4 rounded-full" />}
        </React.Fragment>
      ))}
    </CardContent>
  </Card>
);

const OperationsPipelineError: React.FC<{ message?: string }> = ({
  message,
}) => (
  <Card className="w-full border-rose-500/20 bg-rose-500/5">
    <CardContent className="p-6 flex flex-col items-center justify-center text-center">
      <AlertTriangle className="h-6 w-6 text-rose-500 mb-2" />
      <h4 className="text-xs font-bold uppercase tracking-wider text-rose-500">
        Pipeline Processing Disturbance
      </h4>
      <p className="text-xs text-muted-foreground mt-1 max-w-sm">
        Could not aggregate the workflow stage matrices from core services.{" "}
        {message}
      </p>
    </CardContent>
  </Card>
);
