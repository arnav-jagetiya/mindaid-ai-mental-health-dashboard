import { apiClient } from "@/api/client";
import { ENDPOINTS } from "@/api/endpoints";
import { SuccessResponse } from "@/types/api";
import { InsightAnalysis } from "@/features/insights/types/insight";
import { GenerateInsightSchemaType } from "@/features/insights/schemas/insightSchema";

export async function fetchLatestInsight(): Promise<InsightAnalysis> {
  const response = await apiClient.get<SuccessResponse<InsightAnalysis>>(ENDPOINTS.insights.latest);
  return response.data.data;
}

export async function generateFreshInsight(payload?: GenerateInsightSchemaType): Promise<InsightAnalysis> {
  const response = await apiClient.post<SuccessResponse<InsightAnalysis>>(ENDPOINTS.insights.generate, payload || {
    analysis_type: "WEEKLY_SUMMARY",
    period_days: 7,
  });
  return response.data.data;
}
