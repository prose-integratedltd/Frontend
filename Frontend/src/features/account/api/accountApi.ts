import { API } from "@/api";
import type {
  AccountPerformancePeriod,
  AccountPerformanceResponse,
} from "../types/accountTypes";

export async function getAccountPerformance(
  period: AccountPerformancePeriod,
  userId?: number,
) {
  const { data } = await API.get<AccountPerformanceResponse>(
    "/auth/me/performance/",
    { params: { period, ...(userId ? { user_id: userId } : {}) } },
  );
  return data;
}