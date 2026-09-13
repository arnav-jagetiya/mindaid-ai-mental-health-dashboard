import React, { useEffect, useRef } from "react";
import { X, Edit3, Trash2, Calendar, Clock, Hash } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import { JournalEntry, TagRead } from "@/features/journal/types/journal";
import { formatRelativeDate, formatReadingMetadata } from "@/utils/formatters";
import { formatDate } from "@/utils/formatters";

interface MoodConfig {
  label: string;
  className: string;
}

const getMoodConfig = (score?: number | null): MoodConfig | null => {
  if (score === null || score === undefined) return null;
  const map: Record<number, MoodConfig> = {
    5: { label: "Excellent", className: "bg-success/10 text-success border-success/20" },
    4: { label: "Good", className: "bg-info/10 text-info border-info/20" },
    3: { label: "Neutral", className: "bg-accent/10 text-accent border-accent/20" },
    2: { label: "Low", className: "bg-warning/10 text-warning border-warning/20" },
    1: { label: "Very Low", className: "bg-danger/10 text-danger border-danger/20" },
  };
  return map[score] || null;
};

const getTagName = (tag: string | TagRead): string =>
  typeof tag === "string" ? tag : tag?.name || String(tag);

interface JournalDetailDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  entry?: JournalEntry | null;
  isLoading?: boolean;
  onEdit?: (entry: JournalEntry) => void;
  onDelete?: (entry: JournalEntry) => void;
}

export const JournalDetailDrawer: React.FC<JournalDetailDrawerProps> = ({
  isOpen,
  onClose,
  entry,
  isLoading = false,
  onEdit,
  onDelete,
}) => {
  const drawerRef = useRef<HTMLDivElement>(null);

  // ESC to close
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  // Trap focus inside drawer
  useEffect(() => {
    if (isOpen) {
      // Focus the close button
      const closeBtn = drawerRef.current?.querySelector<HTMLButtonElement>("[data-drawer-close]");
      closeBtn?.focus();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const moodConfig = entry ? getMoodConfig(entry.mood_score) : null;

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer */}
      <div
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-label={entry ? `Journal entry: ${entry.title || "Untitled Reflection"}` : "Journal entry details"}
        className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-surface border-l border-border shadow-2xl flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <h2 className="text-base font-semibold text-text-primary">
            Reflection Details
          </h2>
          <div className="flex items-center gap-1">
            {entry && onEdit && (
              <button
                type="button"
                onClick={() => onEdit(entry)}
                aria-label="Edit reflection"
                className="p-2 rounded-lg text-text-muted hover:text-accent hover:bg-surface-subtle transition-colors"
              >
                <Edit3 className="w-4 h-4" />
              </button>
            )}
            {entry && onDelete && (
              <button
                type="button"
                onClick={() => onDelete(entry)}
                aria-label="Delete reflection"
                className="p-2 rounded-lg text-text-muted hover:text-danger hover:bg-surface-subtle transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              data-drawer-close
              onClick={onClose}
              aria-label="Close drawer"
              className="p-2 rounded-lg text-text-muted hover:text-text-primary hover:bg-surface-subtle transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {isLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-8 w-3/4" />
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-40 w-full" />
            </div>
          ) : entry ? (
            <div className="space-y-5">
              {/* Meta row: mood + date */}
              <div className="flex items-center gap-2.5 flex-wrap">
                {moodConfig && (
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${moodConfig.className}`}
                  >
                    {moodConfig.label}
                  </span>
                )}
                <span className="inline-flex items-center gap-1 text-xs text-text-muted font-medium">
                  <Calendar className="w-3 h-3" />
                  {formatRelativeDate(entry.entry_date)}
                </span>
                <span className="inline-flex items-center gap-1 text-xs text-text-muted font-medium">
                  <Clock className="w-3 h-3" />
                  {formatReadingMetadata(entry.content)}
                </span>
              </div>

              {/* Title */}
              <h3 className="text-xl font-bold text-text-primary leading-snug break-words">
                {entry.title || "Untitled Reflection"}
              </h3>

              {/* Full content */}
              <div className="text-sm text-text-secondary leading-relaxed whitespace-pre-wrap break-words">
                {entry.content}
              </div>

              {/* Tags */}
              {entry.tags && entry.tags.length > 0 && (
                <div className="pt-3 border-t border-border">
                  <div className="flex items-center gap-1.5 mb-2">
                    <Hash className="w-3.5 h-3.5 text-text-muted" />
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-text-muted">
                      Tags
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {entry.tags.map((tag, idx) => (
                      <Badge key={typeof tag === "string" ? `${tag}-${idx}` : tag.id || `${tag.name}-${idx}`} variant="default" className="text-[11px] py-0 px-2">
                        #{getTagName(tag)}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Timestamps */}
              <div className="pt-3 border-t border-border space-y-1">
                <p className="text-[11px] text-text-muted">
                  Created: {formatDate(entry.created_at)}
                </p>
                {entry.updated_at !== entry.created_at && (
                  <p className="text-[11px] text-text-muted">
                    Updated: {formatDate(entry.updated_at)}
                  </p>
                )}
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-full text-sm text-text-muted">
              No entry selected.
            </div>
          )}
        </div>
      </div>
    </>
  );
};


