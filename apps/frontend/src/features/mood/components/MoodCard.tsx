import React from "react";
import { MoreVertical, Edit3, Trash2 } from "lucide-react";
import { MoodEntry } from "@/features/mood/types/mood";
import { formatRelativeDate } from "@/utils/formatters";

interface MoodCardProps {
  entry: MoodEntry;
  onEdit?: (entry: MoodEntry) => void;
  onDelete?: (entry: MoodEntry) => void;
}

export const MoodCard: React.FC<MoodCardProps> = ({ entry, onEdit, onDelete }) => {
  const getMoodConfig = (score: number) => {
    switch (score) {
      case 5: return { label: "Very Good", className: "bg-success/10 text-success", emoji: "😌" };
      case 4: return { label: "Good", className: "bg-info/10 text-info", emoji: "🙂" };
      case 3: return { label: "Neutral", className: "bg-accent/10 text-accent", emoji: "😐" };
      case 2: return { label: "Sad", className: "bg-warning/10 text-warning", emoji: "🙁" };
      case 1: return { label: "Very Sad", className: "bg-danger/10 text-danger", emoji: "😞" };
      default: return { label: "Unknown", className: "bg-surface-elevated text-text-secondary", emoji: "❓" };
    }
  };

  const config = getMoodConfig(entry.mood_score);
  const [showMenu, setShowMenu] = React.useState(false);

  return (
    <div className="group bg-surface hover:bg-surface-elevated transition-colors rounded-[2rem] border border-border/40 p-6 flex flex-col relative">
      <div className="flex flex-row items-start justify-between pb-3">
        <div className="flex flex-col gap-1.5">
          <span className={`inline-flex items-center gap-1.5 w-max px-3 py-1 rounded-full text-[11px] font-bold tracking-wide uppercase ${config.className}`}>
            <span className="text-[13px] grayscale-[0.2]">{config.emoji}</span> {config.label}
          </span>
          <span className="text-xs text-text-muted font-medium">{formatRelativeDate(entry.entry_date)}</span>
        </div>
        
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowMenu(!showMenu)}
            onBlur={() => setTimeout(() => setShowMenu(false), 200)}
            className="p-2 rounded-full text-text-muted hover:text-text-primary hover:bg-surface-subtle transition-colors"
          >
            <MoreVertical className="w-4 h-4" />
          </button>
          
          {showMenu && (
            <div className="absolute right-0 top-10 w-36 bg-surface border border-border/60 rounded-2xl shadow-xl py-2 z-10 animate-in fade-in zoom-in-95">
              <button
                onMouseDown={(e) => { e.preventDefault(); setShowMenu(false); onEdit?.(entry); }}
                className="w-full flex items-center gap-3 px-4 py-2 text-sm font-semibold text-text-secondary hover:bg-surface-subtle hover:text-text-primary transition-colors text-left"
              >
                <Edit3 className="w-4 h-4" /> Edit
              </button>
              <button
                onMouseDown={(e) => { e.preventDefault(); setShowMenu(false); onDelete?.(entry); }}
                className="w-full flex items-center gap-3 px-4 py-2 text-sm font-semibold text-danger hover:bg-danger/10 transition-colors text-left"
              >
                <Trash2 className="w-4 h-4" /> Delete
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 flex flex-col justify-end mt-2">
        {entry.notes && (
          <p className="text-sm text-text-secondary font-medium line-clamp-3 leading-relaxed break-words mb-4">
            {entry.notes}
          </p>
        )}
        <div className="flex flex-wrap gap-x-4 gap-y-2 text-[11px] font-bold text-text-muted uppercase tracking-widest pt-4 border-t border-border/40">
          {entry.sleep_hours != null && <span>Sleep: {entry.sleep_hours}h</span>}
          {entry.energy_level != null && <span>Energy: {entry.energy_level}/5</span>}
          {entry.stress_level != null && <span>Stress: {entry.stress_level}/5</span>}
        </div>
      </div>
    </div>
  );
};
