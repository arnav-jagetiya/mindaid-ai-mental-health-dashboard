import React from "react";
import { Sparkles, CheckCircle2 } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { InsightAnalysis } from "@/features/insights/types/insight";
import { formatDate } from "@/utils/formatters";

export const InsightCard: React.FC<{ insight: InsightAnalysis }> = ({ insight }) => {
  const getRiskVariant = (risk: string) => {
    switch (risk) {
      case "LOW": return "success";
      case "MODERATE": return "warning";
      case "ELEVATED":
      case "CRITICAL": return "danger";
      default: return "default";
    }
  };

  const payload = insight.analysis_payload;

  return (
    <Card className="border-info/20">
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-info" />
          <CardTitle className="text-lg">AI Mental Health Summary</CardTitle>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={getRiskVariant(insight.risk_level)}>{insight.risk_level} Risk</Badge>
          <span className="text-xs text-slate-400 font-medium">Generated {formatDate(insight.generated_at)}</span>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl">
          {payload.summary}
        </p>

        {payload.key_findings && payload.key_findings.length > 0 && (
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">Key Observations</h4>
            <ul className="space-y-2">
              {payload.key_findings.map((finding, idx) => (
                <li key={idx} className="flex items-start gap-2 text-sm text-text-secondary">
                  <CheckCircle2 className="w-4 h-4 text-success shrink-0 mt-0.5" />
                  <span>{finding}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

