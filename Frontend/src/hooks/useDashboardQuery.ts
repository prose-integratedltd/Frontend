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
  const response = await API.get<DashboardResponse>("/dashboard/operations/", {
    params: {
      start_date: filters.dateRange.start,
      end_date: filters.dateRange.end,
      department: filters.department,
      job_type: filters.jobType,
      location: filters.location,
      q: filters.searchQuery,
    },
  });
  return response.data;
};

export const useDashboardQuery = (filters: DashboardFilterState) => {
  return useQuery({
    queryKey: [DASHBOARD_QUERY_KEY, filters],
    queryFn: () => fetchDashboard(filters),
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });
};
