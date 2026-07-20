import {
  useQuery,
  useQueryClient,
  type UseQueryResult,
} from "@tanstack/react-query";
import { useEffect, useCallback } from "react";
import api from "@/api/client"; // Import your custom configured API instance
import type {
  GlobalDashboardFilters,
  ExecutiveSummaryData,
  PipelineStageData,
  SLAMetricsData,
  HeatmapElementData,
  DepartmentPerformanceData,
  DeliveryLocationMapData,
  OICJobTableData,
  SystemHealthData,
  EnvironmentalMetricsData,
  AIInsightCardData,
  OICAlertData,
  WebSocketOperationUpdate,
} from "../types";

// Helper to construct endpoint query params using the filter object state
const getCleanParams = (filters: GlobalDashboardFilters) => {
  const params: Record<string, any> = {};
  if (filters.date_from) params.date_from = filters.date_from;
  if (filters.date_to) params.date_to = filters.date_to;
  if (filters.department_id) params.department_id = filters.department_id;
  if (filters.client_id) params.client_id = filters.client_id;
  if (filters.assigned_to_id) params.assigned_to_id = filters.assigned_to_id;
  if (filters.job_type?.length) params.job_type = filters.job_type;
  if (filters.status?.length) params.status = filters.status;
  return params;
};

export function useOperationsDashboard(filters: GlobalDashboardFilters) {
  const queryClient = useQueryClient();
  const params = getCleanParams(filters);

  // 1. Executive Summary
  const summaryQuery: UseQueryResult<ExecutiveSummaryData, Error> = useQuery({
    queryKey: ["oic", "summary", filters],
    queryFn: async () => {
      const res = await api.get<ExecutiveSummaryData>("/operations/summary/", {
        params,
      });
      return res.data;
    },
    refetchInterval: 30000,
    staleTime: 15000,
  });

  // 2. Operations Pipeline
  const pipelineQuery: UseQueryResult<PipelineStageData[], Error> = useQuery({
    queryKey: ["oic", "pipeline", filters],
    queryFn: async () => {
      const res = await api.get<PipelineStageData[]>("/operations/pipeline/", {
        params,
      });
      return res.data;
    },
    refetchInterval: 30000,
  });

  // 3. SLA Monitor
  const slaQuery: UseQueryResult<SLAMetricsData, Error> = useQuery({
    queryKey: ["oic", "sla", filters],
    queryFn: async () => {
      const res = await api.get<SLAMetricsData>("/operations/sla/", { params });
      return res.data;
    },
    refetchInterval: 15000,
  });

  // 4. Heatmap Matrix
  const heatmapQuery: UseQueryResult<HeatmapElementData[], Error> = useQuery({
    queryKey: ["oic", "heatmap", filters],
    queryFn: async () => {
      const res = await api.get<HeatmapElementData[]>("/operations/heatmap/", {
        params,
      });
      return res.data;
    },
    staleTime: 300000,
  });

  // 5. Department Performance
  const departmentsQuery: UseQueryResult<DepartmentPerformanceData[], Error> =
    useQuery({
      queryKey: ["oic", "departments", filters],
      queryFn: async () => {
        const res = await api.get<DepartmentPerformanceData[]>(
          "/operations/departments/",
          { params },
        );
        return res.data;
      },
      staleTime: 60000,
    });

  // 6. Map Vectors
  const mapQuery: UseQueryResult<DeliveryLocationMapData[], Error> = useQuery({
    queryKey: ["oic", "map", filters],
    queryFn: async () => {
      const res = await api.get<DeliveryLocationMapData[]>("/operations/map/", {
        params,
      });
      return res.data;
    },
    refetchInterval: 10000,
  });

  // 7. Recent Jobs Table Registry
  const recentJobsQuery: UseQueryResult<OICJobTableData[], Error> = useQuery({
    queryKey: ["oic", "recentJobs", filters],
    queryFn: async () => {
      const res = await api.get<OICJobTableData[]>("/operations/jobs/recent/", {
        params,
      });
      return res.data;
    },
    refetchInterval: 10000,
  });

  // 8. Cluster Architecture System Health
  const systemHealthQuery: UseQueryResult<SystemHealthData, Error> = useQuery({
    queryKey: ["oic", "systemHealth"],
    queryFn: async () => {
      const res = await api.get<SystemHealthData>("/operations/system-health/");
      return res.data;
    },
    refetchInterval: 5000,
  });

  // 9. Weather Telemetry
  const weatherQuery: UseQueryResult<EnvironmentalMetricsData, Error> =
    useQuery({
      queryKey: ["oic", "weather"],
      queryFn: async () => {
        const res = await api.get<EnvironmentalMetricsData>(
          "/operations/weather/",
        );
        return res.data;
      },
      staleTime: 600000,
    });

  // 10. Traffic Core Telemetry
  const trafficQuery: UseQueryResult<EnvironmentalMetricsData, Error> =
    useQuery({
      queryKey: ["oic", "traffic"],
      queryFn: async () => {
        const res = await api.get<EnvironmentalMetricsData>(
          "/operations/traffic/",
        );
        return res.data;
      },
      refetchInterval: 30000,
    });

  // 11. AI Inference Insights Panel
  const predictionsQuery: UseQueryResult<AIInsightCardData[], Error> = useQuery(
    {
      queryKey: ["oic", "predictions", filters],
      queryFn: async () => {
        const res = await api.get<AIInsightCardData[]>(
          "/operations/predictions/",
          { params },
        );
        return res.data;
      },
      staleTime: 60000,
    },
  );

  // 12. System Live Alerts
  const alertsQuery: UseQueryResult<OICAlertData[], Error> = useQuery({
    queryKey: ["oic", "alerts", filters],
    queryFn: async () => {
      const res = await api.get<OICAlertData[]>("/operations/alerts/", {
        params,
      });
      return res.data;
    },
    refetchInterval: 10000,
  });

  // Asynchronous WebSocket cache management channel interface
  const handleWebSocketMessage = useCallback(
    (event: MessageEvent) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === "operation_update") {
          queryClient.invalidateQueries({ queryKey: ["oic"] });
        }
      } catch (err) {
        console.error("OIC Socket Cache Invalidation Interface Error:", err);
      }
    },
    [queryClient],
  );

  useEffect(() => {
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const ws = new WebSocket(
      `${protocol}//${window.location.host}/ws/operations/stream/`,
    );
    ws.onmessage = handleWebSocketMessage;
    return () => ws.close();
  }, [handleWebSocketMessage]);

  return {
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
    alertsQuery,
  };
}
