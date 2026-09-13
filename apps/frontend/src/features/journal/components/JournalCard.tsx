import React from "react";
import { BookOpen, Smile, Clock, ArrowRight } from "lucide-react";
import { JournalEntry } from "@/features/journal/types/journal";
import { isFeatureEnabled } from "@/config/features";

interface JournalCardProps {
  entry: JournalEntry;
  onSelect: (id: string) => void;
  isFeatured?: boolean;
}

export const JournalCard: React.FC<JournalCardProps> = ({ entry, onSelect, isFeatured }) => {
  const isMoodTrackingEnabled = isFeatureEnabled("MOOD_TRACKING");
  const formattedDate = new Date(entry.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

  return (
    <div 
      onClick={() => onSelect(entry.id)}
      className={`group cursor-pointer bg-surface rounded-[2rem] border border-border/40 transition-all duration-300 hover:bg-surface-elevated flex flex-col relative overflow-hidden ${isFeatured ? "p-8 md:p-10 border-accent/20 bg-accent/5" : "p-6 md:p-8"}`}
    >
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-surface-subtle border border-border/60 rounded-full text-[11px] font-bold text-text-muted uppercase tracking-widest">
          <Clock className="w-3.5 h-3.5" />
          {formattedDate}
        </span>
        
        {isMoodTrackingEnabled && entry.mood_score && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-warning/10 text-warning rounded-full text-[11px] font-bold uppercase tracking-widest">
            <Smile className="w-3.5 h-3.5" />
            Mood: {entry.mood_score}/5
          </span>
        )}
      </div>

      <h3 className={`font-bold text-text-primary mb-4 leading-tight group-hover:text-accent transition-colors ${isFeatured ? "text-2xl md:text-3xl" : "text-xl md:text-2xl"}`}>
        {entry.title || "Untitled Reflection"}
      </h3>
      
      <p className={`text-text-secondary leading-relaxed font-medium mb-6 ${isFeatured ? "line-clamp-4 text-base md:text-lg" : "line-clamp-3 text-sm md:text-base"}`}>
        {entry.content}
      </p>

      <div className="mt-auto pt-6 border-t border-border/40 flex items-center justify-between">
        <div className="flex gap-4">
        </div>
        
        <div className="w-10 h-10 rounded-full bg-surface-subtle flex items-center justify-center group-hover:bg-accent group-hover:text-white transition-colors text-text-muted">
          <ArrowRight className="w-4 h-4" />
        </div>
      </div>
    </div>
  );
};
