import { API } from "@/api";
import type {
  AccountPerformancePeriod,
  AccountPerformanceResponse,
} from "../types/accountTypes";

export async function getAccountPerformance(
  period: AccountPerformancePeriod,
) {
  const { data } = await API.get<AccountPerformanceResponse>(
    "/auth/me/performance/",
    { params: { period } },
  );
  return data;
}