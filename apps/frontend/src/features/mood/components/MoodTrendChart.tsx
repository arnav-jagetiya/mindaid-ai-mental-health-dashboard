import React, { useMemo } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { MoodEntry } from "@/features/mood/types/mood";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

interface MoodTrendChartProps {
  entries: MoodEntry[];
  isLoading?: boolean;
}

const formatShortDate = (dateStr: string) => {
  const d = new Date(dateStr);
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
};

export const MoodTrendChart: React.FC<MoodTrendChartProps> = ({ entries, isLoading }) => {
  const data = useMemo(() => {
    // Sort entries by date ascending for the chart
    return [...entries]
      .sort((a, b) => new Date(a.entry_date).getTime() - new Date(b.entry_date).getTime())
      .map((entry) => ({
        date: entry.entry_date,
        formattedDate: formatShortDate(entry.entry_date),
        score: entry.mood_score,
      }));
  }, [entries]);

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-semibold">Mood Trends</CardTitle>
        </CardHeader>
        <CardContent className="h-[250px] flex items-center justify-center text-sm text-text-muted">
          Loading chart data...
        </CardContent>
      </Card>
    );
  }

  if (data.length < 2) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-semibold">Mood Trends</CardTitle>
        </CardHeader>
        <CardContent className="h-[250px] flex flex-col items-center justify-center text-center text-sm text-text-secondary">
          <p>Not enough entries yet to show a meaningful trend.</p>
          <p className="mt-1 text-text-muted">Log at least two check-ins to see your mood over time.</p>
        </CardContent>
      </Card>
    );
  }

  const firstScore = data[0].score;
  const lastScore = data[data.length - 1].score;
  const diff = lastScore - firstScore;

  let TrendIcon = Minus;
  let trendColor = "text-text-secondary";
  let trendText = "Stable";

  if (diff > 0) {
    TrendIcon = TrendingUp;
    trendColor = "text-success";
    trendText = "Trending Up";
  } else if (diff < 0) {
    TrendIcon = TrendingDown;
    trendColor = "text-danger";
    trendText = "Trending Down";
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-base font-semibold">Mood Trends</CardTitle>
        <div className={`flex items-center gap-1.5 text-xs font-semibold ${trendColor}`} aria-label={`Overall trend: ${trendText}`}>
          <TrendIcon className="w-4 h-4" />
          <span>{trendText}</span>
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-[250px] w-full mt-4" aria-label="Line chart showing mood scores over time">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" opacity={0.5} />
              <XAxis
                dataKey="formattedDate"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: "#64748B" }}
                dy={10}
              />
              <YAxis
                domain={[1, 5]}
                ticks={[1, 2, 3, 4, 5]}
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: "#64748B" }}
                dx={-10}
                tickFormatter={(value) => value.toString()}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: "12px",
                  border: "none",
                  boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)",
                }}
                labelStyle={{ fontWeight: "bold", color: "#0F172A", marginBottom: "4px" }}
                formatter={(value: number) => {
                  const labels: Record<number, string> = {
                    5: "😌 Very Good",
                    4: "🙂 Good",
                    3: "😐 Neutral",
                    2: "🙁 Sad",
                    1: "😞 Very Sad",
                  };
                  return [labels[value], "Mood"];
                }}
              />
              <Line
                type="monotone"
                dataKey="score"
                stroke="#0D9488"
                strokeWidth={3}
                dot={{ r: 4, fill: "#0D9488", strokeWidth: 0 }}
                activeDot={{ r: 6, fill: "#0D9488", stroke: "#CCFBF1", strokeWidth: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
};

