import { API } from "@/api";
import type {
  DashboardFilterState,
  DashboardResponse,
} from "@/features/dashboard/types/dashboardContract";
import { useQuery } from "@tanstack/react-query";

export const DASHBOARD_QUERY_KEY = "operational-dashboard";

const fetchDashboard = async (
  filters: DashboardFilterState,
): Promise<DashboardResponse> => {
  const response = await API.get<Partial<DashboardResponse> | null>(
    "/dashboard/operations/",
    {
      params: {
        start_date: filters.dateRange.start,
        end_date: filters.dateRange.end,
        department: filters.department,
        job_type: filters.jobType,
        location: filters.location,
        q: filters.searchQuery,
      },
    },
  );
  const payload = response.data;
  return {
    meta: {
      generated_at: payload?.meta?.generated_at ?? "",
      execution_time_ms: payload?.meta?.execution_time_ms ?? 0,
      operating_currency: payload?.meta?.operating_currency ?? "",
      user_role: payload?.meta?.user_role ?? "ADMIN",
      user_permissions: payload?.meta?.user_permissions ?? [],
    },
    summary: payload?.summary ?? {},
    charts: {
      revenue_trend: payload?.charts?.revenue_trend ?? [],
      department_workload: payload?.charts?.department_workload ?? [],
      job_by_status: payload?.charts?.job_by_status ?? {
        DRAFT: 0,
        PENDING: 0,
        DISPATCHED: 0,
        IN_PROGRESS: 0,
        COMPLETED: 0,
        CANCELLED: 0,
        OTHER: 0,
      },
    },
    tables: {
      recent_jobs: payload?.tables?.recent_jobs ?? [],
      delayed_jobs: payload?.tables?.delayed_jobs ?? [],
      pending_rfqs: payload?.tables?.pending_rfqs ?? [],
    },
    alerts: payload?.alerts ?? [],
    activities: payload?.activities ?? [],
  };
};

export const useDashboardQuery = (
  filters: DashboardFilterState,
  userId: string,
) => {
  return useQuery({
    queryKey: [DASHBOARD_QUERY_KEY, userId, filters],
    queryFn: () => fetchDashboard(filters),
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });
};
