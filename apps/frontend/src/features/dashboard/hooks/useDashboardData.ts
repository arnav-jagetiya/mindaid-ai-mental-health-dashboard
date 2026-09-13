import { useQuery } from "@tanstack/react-query";
import { fetchDashboardSummary } from "@/features/dashboard/api/dashboardApi";

export function useDashboardSummary(days: number = 30) {
  return useQuery({
    queryKey: ["dashboard", "summary", days],
    queryFn: () => fetchDashboardSummary(days),
  });
}
