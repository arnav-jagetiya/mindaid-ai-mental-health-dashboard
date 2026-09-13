import React from "react";
import { Activity, Brain, Moon } from "lucide-react";
import { DashboardSummary } from "@/features/dashboard/types/dashboard";

interface WellbeingSnapshotProps {
  summary: DashboardSummary;
}

export const WellbeingSnapshot: React.FC<WellbeingSnapshotProps> = ({ summary }) => {
  const metrics = [
    {
      label: "Current Mood",
      value: summary.mood?.average?.toFixed(1) || "-",
      subtitle: "7-day average",
      icon: Activity,
      color: "text-accent",
      bg: "bg-accent/10",
    },
    {
      label: "Stress Level",
      value: summary.stress?.average?.toFixed(1) || "-",
      subtitle: "7-day average",
      icon: Brain,
      color: "text-warning",
      bg: "bg-warning/10",
    },
    {
      label: "Sleep",
      value: summary.sleep_avg_hours ? `${summary.sleep_avg_hours.toFixed(1)}h` : "-",
      subtitle: "7-day average",
      icon: Moon,
      color: "text-info",
      bg: "bg-info/10",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {metrics.map((metric, idx) => {
        const Icon = metric.icon;
        return (
          <div key={idx} className="bg-surface-subtle rounded-3xl p-6 flex flex-col justify-between border border-border/40">
            <div className="flex items-center gap-3 mb-4">
              <div className={`p-3 rounded-2xl ${metric.bg} ${metric.color}`}>
                <Icon className="w-6 h-6" />
              </div>
              <h3 className="text-text-secondary font-bold text-sm tracking-wide uppercase">{metric.label}</h3>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-bold text-text-primary tracking-tight">{metric.value}</span>
              <span className="text-xs font-semibold text-text-muted">{metric.subtitle}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
};
