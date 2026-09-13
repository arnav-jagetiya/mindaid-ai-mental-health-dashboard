import React from "react";
import { MoodQueryParams } from "@/features/mood/types/mood";

interface MoodToolbarProps {
  filters: Omit<MoodQueryParams, "cursor" | "limit">;
  onChange: (filters: Omit<MoodQueryParams, "cursor" | "limit">) => void;
}

const subDays = (d: Date, days: number) => new Date(d.getTime() - days * 24 * 60 * 60 * 1000);
const formatDate = (d: Date) => d.toISOString().split("T")[0];

export const MoodToolbar: React.FC<MoodToolbarProps> = ({ filters, onChange }) => {
  const handlePresetChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const days = parseInt(e.target.value, 10);
    if (isNaN(days)) {
      onChange({ ...filters, start_date: undefined, end_date: undefined });
      return;
    }
    const today = new Date();
    const startDate = subDays(today, days);
    onChange({
      ...filters,
      start_date: formatDate(startDate),
      end_date: formatDate(today),
    });
  };

  // Determine current preset based on dates
  let currentPreset = "";
  if (filters.start_date && filters.end_date) {
    const start = new Date(filters.start_date);
    const end = new Date(filters.end_date);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    if (diffDays === 7) currentPreset = "7";
    else if (diffDays === 30) currentPreset = "30";
    else if (diffDays === 90) currentPreset = "90";
  }

  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-surface p-4 rounded-xl border border-border shadow-sm">
      <div className="flex items-center gap-3">
        <label className="text-sm font-semibold text-text-primary">
          Time Period:
        </label>
        <select
          value={currentPreset}
          onChange={handlePresetChange}
          className="px-3 py-1.5 rounded-lg text-sm bg-surface-subtle border border-border text-text-primary outline-none focus:ring-2 focus:ring-focus"
        >
          <option value="">All Time</option>
          <option value="7">Last 7 Days</option>
          <option value="30">Last 30 Days</option>
          <option value="90">Last 90 Days</option>
        </select>
      </div>

      <div className="flex items-center gap-2">
        <input
          type="date"
          value={filters.start_date || ""}
          onChange={(e) => onChange({ ...filters, start_date: e.target.value || undefined })}
          className="px-3 py-1.5 rounded-lg text-sm bg-surface-subtle border border-border text-text-primary outline-none"
        />
        <span className="text-text-muted">-</span>
        <input
          type="date"
          value={filters.end_date || ""}
          onChange={(e) => onChange({ ...filters, end_date: e.target.value || undefined })}
          className="px-3 py-1.5 rounded-lg text-sm bg-surface-subtle border border-border text-text-primary outline-none"
        />
      </div>
    </div>
  );
};

