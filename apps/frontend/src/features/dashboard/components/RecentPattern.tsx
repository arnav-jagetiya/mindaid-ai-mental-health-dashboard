import React from "react";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { DashboardSummary } from "../types/dashboard";

interface RecentPatternProps {
  summary: DashboardSummary;
}

export const RecentPattern: React.FC<RecentPatternProps> = ({ summary }) => {
  const trend = summary.mood?.trend;
  const isUp = trend === "up";
  const isDown = trend === "down";

  return (
    <div className="bg-surface rounded-3xl p-6 md:p-8 border border-border/40 shadow-sm flex items-center justify-between">
      <div>
        <h3 className="text-sm font-bold text-text-muted tracking-widest uppercase mb-1">Mood Pattern</h3>
        <p className="text-lg font-bold text-text-primary">
          {isUp ? "Trending Positively" : isDown ? "Trending Negatively" : "Stable Pattern"}
        </p>
      </div>
      <div className={`p-4 rounded-2xl ${isUp ? 'bg-success/10 text-success' : isDown ? 'bg-danger/10 text-danger' : 'bg-surface-elevated text-text-secondary'}`}>
        {isUp ? <TrendingUp className="w-6 h-6" /> : isDown ? <TrendingDown className="w-6 h-6" /> : <Minus className="w-6 h-6" />}
      </div>
    </div>
  );
};
