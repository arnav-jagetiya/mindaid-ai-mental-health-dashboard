import { apiClient } from "@/api/client";
import { ENDPOINTS } from "@/api/endpoints";
import { SuccessResponse } from "@/types/api";
import { DashboardSummary } from "@/features/dashboard/types/dashboard";

export async function fetchDashboardSummary(days: number = 30): Promise<DashboardSummary> {
  const res = await apiClient.get<SuccessResponse<DashboardSummary>>(ENDPOINTS.dashboard.summary, {
    params: { days }
  });
  return res.data.data;
}
