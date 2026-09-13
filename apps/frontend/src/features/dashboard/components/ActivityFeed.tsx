import React, { useMemo } from "react";
import { DashboardActivity } from "../types/dashboard";
import { Smile, BookOpen } from "lucide-react";
import { formatRelativeDate } from "@/utils/formatters";

interface ActivityFeedProps {
  activities: DashboardActivity[];
}

export const ActivityFeed: React.FC<ActivityFeedProps> = ({ activities }) => {
  // FIX: Force representation of both Mood and Journal in preview
  const displayActivities = useMemo(() => {
    const moods = activities.filter(a => a.type === "mood_checkin");
    const journals = activities.filter(a => a.type === "journal_entry");
    
    if (moods.length > 0 && journals.length > 0) {
      const topMoods = moods.slice(0, 2);
      const topJournals = journals.slice(0, 2);
      return [...topMoods, ...topJournals].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    }
    return activities.slice(0, 4);
  }, [activities]);

  if (!activities || activities.length === 0) return null;

  return (
    <div className="bg-surface rounded-3xl p-6 md:p-8 border border-border/40 h-full shadow-sm">
      <h3 className="text-lg font-bold text-text-primary tracking-tight mb-6">Recent Activity</h3>
      <div className="space-y-4">
        {displayActivities.map((act, i) => (
          <div key={i} className="flex items-start gap-4 p-4 rounded-2xl bg-surface-subtle border border-border/40 hover:bg-surface-elevated transition-colors">
            <div className={`p-2.5 rounded-xl shrink-0 ${act.type === 'mood_checkin' ? 'bg-warning/10 text-warning' : 'bg-info/10 text-info'}`}>
              {act.type === 'mood_checkin' ? <Smile className="w-4 h-4" /> : <BookOpen className="w-4 h-4" />}
            </div>
            <div>
              <h4 className="text-sm font-bold text-text-primary leading-tight mb-1">{act.title}</h4>
              <p className="text-xs font-medium text-text-muted">{formatRelativeDate(act.timestamp)}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
