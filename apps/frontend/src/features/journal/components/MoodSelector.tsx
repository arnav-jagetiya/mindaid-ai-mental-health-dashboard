import React from "react";
import { clsx } from "clsx";

interface MoodOption {
  score: number;
  label: string;
  activeClass: string;
}

const MOOD_OPTIONS: MoodOption[] = [
  { score: 1, label: "Very Low", activeClass: "bg-danger/10 text-danger border-danger ring-danger/20" },
  { score: 2, label: "Low", activeClass: "bg-warning/10 text-warning border-warning ring-warning/20" },
  { score: 3, label: "Neutral", activeClass: "bg-accent/10 text-accent border-accent ring-accent/20" },
  { score: 4, label: "Good", activeClass: "bg-info/10 text-info border-info ring-info/20" },
  { score: 5, label: "Excellent", activeClass: "bg-success/10 text-success border-success ring-success/20" },
];

interface MoodSelectorProps {
  value?: number | null;
  onChange: (score: number | null) => void;
  disabled?: boolean;
}

export const MoodSelector: React.FC<MoodSelectorProps> = ({ value, onChange, disabled = false }) => {
  const handleSelect = (score: number) => {
    if (disabled) return;
    // Toggle off if already selected
    onChange(value === score ? null : score);
  };

  return (
    <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Mood score">
      {MOOD_OPTIONS.map((mood) => {
        const isActive = value === mood.score;
        return (
          <button
            key={mood.score}
            type="button"
            role="radio"
            aria-checked={isActive}
            aria-label={`${mood.label} (${mood.score} of 5)`}
            disabled={disabled}
            onClick={() => handleSelect(mood.score)}
            className={clsx(
              "px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1",
              "disabled:opacity-50 disabled:cursor-not-allowed",
              isActive
                ? mood.activeClass
                : "border-border text-text-muted hover:border-border-strong hover:text-text-primary bg-surface"
            )}
          >
            {mood.label}
          </button>
        );
      })}
    </div>
  );
};
