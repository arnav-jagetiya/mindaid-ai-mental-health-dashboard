import React, { useState } from "react";
import { useDashboardSummary } from "../hooks/useDashboardData";
import { useAuth } from "@/context/AuthContext";
import { Skeleton } from "@/components/ui/Skeleton";
import { DashboardChart } from "../components/DashboardChart";
import { WellbeingSnapshot } from "../components/WellbeingSnapshot";
import { ActivityFeed } from "../components/ActivityFeed";
import { RecentPattern } from "../components/RecentPattern";
import { NextStep } from "../components/NextStep";
import { AIEntry } from "../components/AIEntry";
import { QuickActions } from "../components/QuickActions";
import { EmptyDashboardState } from "../components/EmptyDashboardState";
import { Calendar } from "lucide-react";
import { Button } from "@/components/ui/Button";

const DashboardPage: React.FC = () => {
  const [period, setPeriod] = useState<7 | 30 | 90>(30);
  const { data: summary, isLoading, error } = useDashboardSummary(period);
  const { profile } = useAuth();

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  const firstName = profile?.first_name || "there";
  const aiEnabled = profile?.ai_analysis_enabled ?? false;

  if (isLoading) {
    return (
      <div className="space-y-6 md:space-y-8 pb-12 max-w-6xl mx-auto animate-pulse">
        <div className="flex justify-between items-center">
          <Skeleton className="h-10 w-64 rounded-xl" />
          <Skeleton className="h-10 w-48 rounded-xl" />
        </div>
        <Skeleton className="h-12 w-full max-w-2xl rounded-xl" />
        <Skeleton className="h-64 w-full rounded-3xl" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Skeleton className="h-96 w-full rounded-3xl" />
          </div>
          <div className="space-y-6">
            <Skeleton className="h-40 w-full rounded-3xl" />
            <Skeleton className="h-96 w-full rounded-3xl" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !summary) {
    return (
      <div className="flex flex-col items-center justify-center h-64 max-w-6xl mx-auto">
        <p className="text-text-muted">Failed to load dashboard data. Please try again later.</p>
        <Button variant="outline" className="mt-4" onClick={() => window.location.reload()}>Retry</Button>
      </div>
    );
  }

  const hasData = summary.mood_count > 0 || summary.journal_count > 0;

  return (
    <div className="space-y-5 md:space-y-6 pb-12 max-w-6xl mx-auto">
      
      {/* Section 1: Personal Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-text-primary">
            {getGreeting()}, {firstName}
          </h1>
          <p className="text-text-secondary mt-1.5 font-medium">
            Here's a gentle look at how you've been doing lately.
          </p>
        </div>
        
        {/* Compact Period Selector */}
        {hasData && (
          <div className="flex items-center bg-surface border border-border rounded-xl p-1 shadow-sm shrink-0">
            <div className="px-2 text-text-muted">
              <Calendar className="w-4 h-4" />
            </div>
            {[7, 30, 90].map((p) => (
              <button
                key={p}
                onClick={() => setPeriod(p as 7 | 30 | 90)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus ${
                  period === p 
                    ? "bg-surface-elevated text-text-primary shadow-sm" 
                    : "text-text-muted hover:text-text-primary dark:hover:text-text-primary"
                }`}
              >
                {p}D
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Section 8: Quick Actions */}
      <QuickActions aiEnabled={aiEnabled} />

      {/* Section 2: Primary Wellbeing Snapshot (or Empty State) */}
      {!hasData ? (
        <EmptyDashboardState />
      ) : (
        <WellbeingSnapshot summary={summary} />
      )}

      {/* Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-2">
        
        {/* Left Column (Chart + Pattern) */}
        <div className="lg:col-span-2 space-y-6 flex flex-col">
          {/* Section 3: Recent Pattern / Reflection */}
          <RecentPattern summary={summary} />
          
          {/* Section 4: Mood + Stress Visualization */}
          <div className="flex-1">
            <DashboardChart data={summary.mood_chart_data || []} />
          </div>
        </div>
        
        {/* Right Column (Actions, AI, Feed) */}
        <div className="space-y-6 flex flex-col">
          {/* Section 5: Actionable Next Step */}
          <NextStep summary={summary} />
          
          {/* Section 6: AI Assistant Entry */}
          {aiEnabled && <AIEntry />}
          
          {/* Section 7: Recent Activity */}
          <div className="flex-1">
            <ActivityFeed activities={summary.recent_activity || []} />
          </div>
        </div>
        
      </div>
    </div>
  );
};

export default DashboardPage;


