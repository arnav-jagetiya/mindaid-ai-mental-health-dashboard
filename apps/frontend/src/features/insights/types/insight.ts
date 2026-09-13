export interface RecommendedResourceRead {
  resource_id: string;
  slug?: string | null;
  title?: string | null;
  relevance_score: number;
  recommendation_reason?: string | null;
  display_order: number;
}

export interface InsightAnalysisPayload {
  schema_version: number;
  summary: string;
  key_findings: string[];
  metrics: Record<string, unknown>;
}

export interface InsightAnalysis {
  id: string;
  user_id: string;
  analysis_type: string;
  status: "PENDING" | "GENERATING" | "COMPLETED" | "FAILED" | "EXPIRED";
  risk_level: "LOW" | "MODERATE" | "ELEVATED" | "CRITICAL";
  period_start: string;
  period_end: string;
  analysis_payload: InsightAnalysisPayload;
  confidence_score: number;
  provider_name: string;
  model_name: string;
  model_version: string;
  prompt_version: string;
  recommended_resources: RecommendedResourceRead[];
  generated_at: string;
  expires_at: string;
  created_at: string;
  updated_at: string;
}

export interface InsightAnalysisPage {
  items: InsightAnalysis[];
  next_cursor?: string | null;
  has_more: boolean;
  total_count: number;
}
