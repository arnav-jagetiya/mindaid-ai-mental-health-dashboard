import React, { useMemo } from "react";
import { Card, CardContent } from "@/components/ui/Card";
import { MoodEntry } from "@/features/mood/types/mood";
import { Skeleton } from "@/components/ui/Skeleton";
import { Activity, Brain, Moon } from "lucide-react";

interface MoodStatsProps {
  entries: MoodEntry[];
  isLoading?: boolean;
}

export const MoodStats: React.FC<MoodStatsProps> = ({ entries, isLoading }) => {
  const stats = useMemo(() => {
    if (!entries.length) return null;

    let totalMood = 0;
    let totalSleep = 0;
    let validSleepCount = 0;
    let totalStress = 0;
    let validStressCount = 0;

    entries.forEach((e) => {
      totalMood += e.mood_score;
      if (e.sleep_hours != null) {
        totalSleep += Number(e.sleep_hours);
        validSleepCount++;
      }
      if (e.stress_level != null) {
        totalStress += e.stress_level;
        validStressCount++;
      }
    });

    return {
      avgMood: (totalMood / entries.length).toFixed(1),
      avgSleep: validSleepCount > 0 ? (totalSleep / validSleepCount).toFixed(1) : "--",
      avgStress: validStressCount > 0 ? (totalStress / validStressCount).toFixed(1) : "--",
    };
  }, [entries]);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Skeleton className="h-24 rounded-2xl" />
        <Skeleton className="h-24 rounded-2xl" />
        <Skeleton className="h-24 rounded-2xl" />
      </div>
    );
  }

  if (!stats) {
    return null;
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <Card className="bg-accent/5 border-accent/20">
        <CardContent className="p-4 flex items-center gap-4">
          <div className="p-3 bg-teal-100 dark:bg-teal-900/40 rounded-xl text-teal-600 dark:text-teal-400">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-text-secondary">Average Mood</p>
            <p className="text-2xl font-bold text-text-primary">{stats.avgMood}<span className="text-sm font-normal text-text-muted ml-1">/ 5</span></p>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-info/5 border-info/20">
        <CardContent className="p-4 flex items-center gap-4">
          <div className="p-3 bg-indigo-100 dark:bg-indigo-900/40 rounded-xl text-indigo-600 dark:text-indigo-400">
            <Moon className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-text-secondary">Avg Sleep</p>
            <p className="text-2xl font-bold text-text-primary">{stats.avgSleep}<span className="text-sm font-normal text-text-muted ml-1">hrs</span></p>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-danger/5 border-danger/20">
        <CardContent className="p-4 flex items-center gap-4">
          <div className="p-3 bg-rose-100 dark:bg-rose-900/40 rounded-xl text-rose-600 dark:text-rose-400">
            <Brain className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-text-secondary">Avg Stress</p>
            <p className="text-2xl font-bold text-text-primary">{stats.avgStress}<span className="text-sm font-normal text-text-muted ml-1">/ 5</span></p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

