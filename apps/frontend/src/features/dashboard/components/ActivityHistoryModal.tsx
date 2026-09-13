import React, { useCallback, useEffect, useRef, useState } from "react";
import { DashboardActivity } from "../types/dashboard";
import { Smile, BookOpen, X, Filter } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface ActivityHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  activities: DashboardActivity[];
}

export const ActivityHistoryModal: React.FC<ActivityHistoryModalProps> = ({
  isOpen,
  onClose,
  activities,
}) => {
  const overlayRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const [filter, setFilter] = useState<"all" | "mood" | "journal">("all");

  // Handle ESC
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === overlayRef.current) onClose();
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    if (d.toDateString() === today.toDateString()) return "Today";
    if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
    
    return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(d);
  };

  if (!isOpen) return null;

  const filteredActivities = activities.filter((a) => {
    if (filter === "mood") return a.type === "mood_checkin";
    if (filter === "journal") return a.type === "journal_entry";
    return true;
  });

  return (
    <div
      ref={overlayRef}
      onClick={handleOverlayClick}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-sm sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Activity History"
    >
      <div className="w-full h-[90vh] sm:h-[80vh] sm:max-w-lg bg-surface rounded-t-2xl sm:rounded-2xl shadow-2xl border-t sm:border border-border flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border shrink-0">
          <div>
            <h2 className="text-lg font-semibold text-text-primary">
              Activity History
            </h2>
            <p className="text-xs text-text-secondary mt-0.5">Your recent check-ins and journal entries</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-surface-elevated transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2 px-6 py-3 border-b border-border shrink-0 overflow-x-auto custom-scrollbar">
          <div className="flex items-center gap-1.5 text-text-muted mr-2 shrink-0">
            <Filter className="w-4 h-4" />
          </div>
          {(["all", "mood", "journal"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-sm font-semibold capitalize whitespace-nowrap transition-colors ${
                filter === f
                  ? "bg-surface-elevated text-text-primary"
                  : "text-text-secondary hover:bg-surface-subtle hover:bg-surface-elevated/50"
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto px-6 py-4 custom-scrollbar">
          {filteredActivities.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center text-text-secondary">
              <p>No activity found for this filter.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {filteredActivities.map((item, idx) => {
                const isMood = item.type === "mood_checkin";
                const Icon = isMood ? Smile : BookOpen;
                
                return (
                  <div key={`${item.timestamp}-${idx}`} className="flex gap-4 group">
                    {/* Timeline graphic */}
                    <div className="flex flex-col items-center">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 z-10 ${
                        isMood ? "bg-accent/10 text-accent text-accent" 
                               : "bg-info/10 text-info text-info"
                      }`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      {idx !== filteredActivities.length - 1 && (
                        <div className="w-px h-full bg-surface-elevated/80 -mb-6 mt-2" />
                      )}
                    </div>
                    
                    {/* Content */}
                    <div 
                      className="flex-1 pb-2 cursor-pointer"
                      onClick={() => {
                        onClose();
                        navigate(isMood ? "/mood" : "/journal");
                      }}
                    >
                      <div className="flex justify-between items-baseline mb-1">
                        <p className="text-sm font-semibold text-text-primary group-hover:text-accent group-hover:text-accent-hover transition-colors">
                          {item.title}
                        </p>
                        <span className="text-xs font-medium text-text-muted whitespace-nowrap ml-2">
                          {formatDate(item.date)}
                        </span>
                      </div>
                      
                      {isMood && item.score && (
                        <p className="text-xs text-text-secondary bg-surface-subtle inline-block px-2 py-1 rounded-md mt-1">
                          Mood Score: <span className="font-semibold text-text-primary">{item.score} / 5</span>
                        </p>
                      )}
                      
                      {!isMood && item.preview && (
                        <p className="text-sm text-text-secondary line-clamp-2 mt-1 leading-relaxed bg-surface-subtle bg-surface-subtle p-2.5 rounded-lg border border-border/50">
                          {item.preview}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};





