export interface DashboardTrend {
  average: number;
  latest: number;
  trend: "up" | "down" | "stable" | "insufficient_data";
  count: number;
}

export interface DashboardActivity {
  type: "mood_checkin" | "journal_entry";
  title: "Mood check-in" | string;
  score?: number;
  preview?: string;
  timestamp: string;
  date: string;
}

export interface DashboardChartData {
  date: string;
  mood_score: number;
  stress_level: number;
  energy_level: number;
}

export interface DashboardSummary {
  period_start: string;
  period_end: string;
  mood: DashboardTrend;
  stress: DashboardTrend;
  energy: DashboardTrend;
  sleep_avg_hours: number;
  journal_count: number;
  mood_count: number;
  streak_days: number;
  recent_activity: DashboardActivity[];
  mood_chart_data: DashboardChartData[];
}
