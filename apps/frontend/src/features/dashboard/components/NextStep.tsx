import React from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import { DashboardSummary } from "../types/dashboard";

interface NextStepProps {
  summary: DashboardSummary;
}

export const NextStep: React.FC<NextStepProps> = ({ summary }) => {
  return (
    <div className="bg-accent/10 rounded-3xl p-6 md:p-8 border border-accent/20 shadow-sm relative overflow-hidden group">
      <div className="absolute top-0 right-0 p-6 opacity-20 group-hover:scale-110 transition-transform duration-500 text-accent">
        <Sparkles className="w-16 h-16" />
      </div>
      <h3 className="text-sm font-bold text-accent/80 tracking-widest uppercase mb-3 relative z-10">Suggested Action</h3>
      <p className="text-xl font-bold text-accent leading-tight mb-6 relative z-10">
        You haven't logged your mood today. Want to check in?
      </p>
      <button className="flex items-center gap-2 text-sm font-bold text-accent bg-surface hover:bg-surface-elevated px-4 py-2.5 rounded-full transition-colors relative z-10 shadow-sm border border-accent/20">
        Check In Now <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  );
};
