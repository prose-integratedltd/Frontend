import React, { useState } from "react";
import { motion } from "framer-motion";
import { Layers, SlidersHorizontal, RefreshCw, RefreshCcw } from "lucide-react";
import type { GlobalDashboardFilters } from "./types";
import { useOperationsDashboard } from "./hooks/useOperationsDashboard";

// Import modular dashboard layout blocks
import { ExecutiveOverview } from "./ExecutiveOverview";
import { OperationsPipeline } from "./OperationsPipeline";
import { OperationsMap } from "./OperationsMap";
import { SLAMonitor } from "./SLAMonitor";
import { OperationsHeatMap } from "./OperationsHeatMap";
import { DepartmentPerformance } from "./DepartmentPerformance";
import { OICRecentJobsTable } from "./OICRecentJobsTable";
import { PeripheralPanel } from "./PeripheralPanel";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const initialFilters: GlobalDashboardFilters = {
  date_from: null,
  date_to: null,
  department_id: null,
  client_id: null,
  job_type: null,
  assigned_to_id: null,
  status: null,
};

export const OperationsCenter: React.FC = () => {
  const [filters, setFilters] =
    useState<GlobalDashboardFilters>(initialFilters);
  const [selectedPipelineStage, setSelectedPipelineStage] = useState<
    string | null
  >(null);

  // Bind reactive custom telemetry data stream hooks
  const {
    summaryQuery,
    pipelineQuery,
    slaQuery,
    heatmapQuery,
    departmentsQuery,
    mapQuery,
    recentJobsQuery,
    systemHealthQuery,
    weatherQuery,
    trafficQuery,
    predictionsQuery,
  } = useOperationsDashboard(filters);

  const resetAllFilters = () => {
    setFilters(initialFilters);
    setSelectedPipelineStage(null);
  };

  const isGlobalLoading = summaryQuery.isLoading || pipelineQuery.isLoading;

  return (
    <div className="min-h-screen w-full bg-background text-foreground p-4 lg:p-6 space-y-6 antialiased selection:bg-primary selection:text-primary-foreground">
      {/* Dynamic Header Command Bar */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b pb-5 gap-4"
      >
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <div className="h-6 w-2 bg-primary rounded-full" />
            <h1 className="text-2xl font-black tracking-tight uppercase font-sans">
              Operations Intelligence Center
            </h1>
          </div>
          <p className="text-xs text-muted-foreground max-w-2xl font-medium">
            Unified mission control environment monitoring live enterprise
            tracking nodes, clearing arrays, asynchronous pipeline
            transformations, and predictive dispatch workloads.
          </p>
        </div>

        {/* Global Structural Command Triggers */}
        <div className="flex items-center space-x-2 shrink-0 self-end sm:self-center">
          <Button
            variant="outline"
            size="sm"
            onClick={resetAllFilters}
            className="h-8 text-xs font-semibold uppercase tracking-wider font-sans border-muted hover:bg-muted/40"
          >
            <RefreshCcw className="h-3.5 w-3.5 mr-1.5" /> Reset Layout
          </Button>
          <div className="h-8 w-[1px] bg-border mx-1" />
          <div className="flex items-center space-x-1.5 text-[11px] font-mono text-muted-foreground px-2.5 py-1 rounded-lg border bg-muted/20">
            <RefreshCw
              className={`h-3 w-3 ${isGlobalLoading ? "animate-spin" : ""}`}
            />
            <span>Telemetry Synchronized</span>
          </div>
        </div>
      </motion.div>

      {/* Grid Block Level 1: Key Performance Sparkboards */}
      <ExecutiveOverview
        data={summaryQuery.data}
        isLoading={summaryQuery.isLoading}
        error={summaryQuery.error}
      />

      {/* Grid Block Level 2: Inter-stage State Pipeline Aggregators */}
      <OperationsPipeline
        data={pipelineQuery.data}
        isLoading={pipelineQuery.isLoading}
        error={pipelineQuery.error}
        selectedStage={selectedPipelineStage}
        onStageSelect={setSelectedPipelineStage}
      />

      {/* Grid Block Level 3: Dual Canvas Mapping & Analytic Dashlets */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 w-full">
        {/* Geographic Core Itinerary Workspace */}
        <div className="lg:col-span-2 w-full h-full">
          <OperationsMap
            data={mapQuery.data}
            isLoading={mapQuery.isLoading}
            error={mapQuery.error}
          />
        </div>

        {/* Realtime Service Level Agreements Watchdog */}
        <div className="w-full h-full">
          <SLAMonitor
            data={slaQuery.data}
            isLoading={slaQuery.isLoading}
            error={slaQuery.error}
          />
        </div>
      </div>

      {/* Grid Block Level 4: Workload Surges & Division Breakdown Modules */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 w-full">
        {/* Structural Matrix Densities */}
        <div className="lg:col-span-2 w-full h-full">
          <OperationsHeatMap
            data={heatmapQuery.data}
            isLoading={heatmapQuery.isLoading}
            error={heatmapQuery.error}
          />
        </div>

        {/* Cross-departmental Efficiency Graphs */}
        <div className="lg:col-span-3 w-full h-full">
          <DepartmentPerformance
            data={departmentsQuery.data}
            isLoading={departmentsQuery.isLoading}
            error={departmentsQuery.error}
          />
        </div>
      </div>

      {/* Grid Block Level 5: Primary Event Table Log Registry */}
      <OICRecentJobsTable
        data={recentJobsQuery.data}
        isLoading={recentJobsQuery.isLoading}
        error={recentJobsQuery.error}
      />

      {/* Grid Block Level 6: Cloud Health and Machine Learning Sub-systems */}
      <PeripheralPanel
        systemHealth={systemHealthQuery.data}
        weather={weatherQuery.data}
        traffic={trafficQuery.data}
        insights={predictionsQuery.data}
        isLoading={systemHealthQuery.isLoading || predictionsQuery.isLoading}
      />
    </div>
  );
};
