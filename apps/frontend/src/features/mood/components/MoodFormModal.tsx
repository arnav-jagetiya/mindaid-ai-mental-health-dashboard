import React, { useCallback, useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { X, CloudRain, Cloud, SunMedium, Sun, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { FormLabel } from "@/components/forms/FormLabel";
import { FormMessage } from "@/components/forms/FormMessage";
import { MoodEntry } from "@/features/mood/types/mood";
import { moodEntrySchema, MoodEntrySchemaType } from "@/features/mood/schemas/moodSchema";

interface MoodFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: MoodEntrySchemaType) => void;
  isSubmitting?: boolean;
  editEntry?: MoodEntry | null;
}

const getTodayFormatted = () => new Date().toISOString().split("T")[0];

export const MoodFormModal: React.FC<MoodFormModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  isSubmitting = false,
  editEntry = null,
}) => {
  const overlayRef = useRef<HTMLDivElement>(null);

  const isEditMode = Boolean(editEntry);

  const defaultValues: MoodEntrySchemaType = editEntry
    ? {
        entry_date: editEntry.entry_date,
        mood_score: editEntry.mood_score,
        energy_level: editEntry.energy_level ?? undefined,
        stress_level: editEntry.stress_level ?? undefined,
        sleep_hours: editEntry.sleep_hours != null ? Number(editEntry.sleep_hours) : undefined,
        notes: editEntry.notes || null,
      }
    : {
        entry_date: getTodayFormatted(),
        mood_score: 3,
        energy_level: 3,
        stress_level: 3,
        sleep_hours: 7.0,
        notes: null,
      };

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isDirty },
  } = useForm<MoodEntrySchemaType>({
    resolver: zodResolver(moodEntrySchema),
    defaultValues,
  });

  const moodScore = watch("mood_score");

  useEffect(() => {
    if (isOpen) {
      reset(
        editEntry
          ? {
              entry_date: editEntry.entry_date,
              mood_score: editEntry.mood_score,
              energy_level: editEntry.energy_level ?? undefined,
              stress_level: editEntry.stress_level ?? undefined,
              sleep_hours: editEntry.sleep_hours != null ? Number(editEntry.sleep_hours) : undefined,
              notes: editEntry.notes || null,
            }
          : {
              entry_date: getTodayFormatted(),
              mood_score: 3,
              energy_level: 3,
              stress_level: 3,
              sleep_hours: 7.0,
              notes: null,
            }
      );
    }
  }, [isOpen, editEntry, reset]);

  // Handle ESC
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  });

  const handleClose = useCallback(() => {
    if (isDirty && !isSubmitting) {
      if (!window.confirm("You have unsaved changes that will be lost. Discard?")) return;
    }
    onClose();
  }, [isDirty, isSubmitting, onClose]);

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === overlayRef.current) handleClose();
  };

  if (!isOpen) return null;

  return (
    <div
      ref={overlayRef}
      onClick={handleOverlayClick}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-sm sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={isEditMode ? "Edit mood check-in" : "Log mood check-in"}
    >
      <div className="w-full h-[95vh] sm:h-auto sm:max-h-[90vh] sm:max-w-lg bg-surface rounded-t-[2.5rem] sm:rounded-3xl shadow-2xl border-t sm:border border-border/60 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border/40 shrink-0">
          <h2 className="text-lg font-semibold text-text-primary">
            {isEditMode ? "Edit Check-in" : "Log Check-in"}
          </h2>
          <button
            type="button"
            onClick={handleClose}
            className="p-1.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-surface-subtle transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <FormLabel htmlFor="entry_date" required>Date</FormLabel>
              <Input
                id="entry_date"
                type="date"
                {...register("entry_date")}
                disabled={isEditMode || isSubmitting}
                error={Boolean(errors.entry_date)}
              />
              <FormMessage error={errors.entry_date?.message} />
            </div>
          </div>

          <div>
            <FormLabel required>Overall Mood</FormLabel>
            <div className="grid grid-cols-5 gap-2 mt-2">
              {[
                { score: 1, label: "Very Sad", emoji: "😞", activeClass: "border-danger/30 bg-danger/10 text-danger" },
                { score: 2, label: "Sad", emoji: "🙁", activeClass: "border-warning/30 bg-warning/10 text-warning" },
                { score: 3, label: "Neutral", emoji: "😐", activeClass: "border-accent/30 bg-accent/10 text-accent" },
                { score: 4, label: "Good", emoji: "🙂", activeClass: "border-info/30 bg-info/10 text-info" },
                { score: 5, label: "Very Good", emoji: "😌", activeClass: "border-success/30 bg-success/10 text-success" },
              ].map((m) => (
                <button
                  key={m.score}
                  type="button"
                  onClick={() => setValue("mood_score", m.score, { shouldDirty: true })}
                  className={`flex flex-col items-center justify-center py-2 px-1 rounded-xl border-2 transition-all ${
                    moodScore === m.score
                      ? m.activeClass
                      : "border-border text-text-muted hover:border-border-strong hover:text-text-primary bg-surface"
                  }`}
                >
                  <span className="text-xl mb-1 grayscale-[0.2]">{m.emoji}</span>
                  <span className="text-[9px] uppercase tracking-wider mt-1 font-bold text-center">{m.label}</span>
                </button>
              ))}
            </div>
            <FormMessage error={errors.mood_score?.message} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <FormLabel htmlFor="sleep_hours">Sleep (Hours)</FormLabel>
              <Input
                id="sleep_hours"
                type="number"
                step="0.5"
                min="0"
                max="24"
                {...register("sleep_hours", { valueAsNumber: true })}
                disabled={isSubmitting}
                error={Boolean(errors.sleep_hours)}
              />
              <FormMessage error={errors.sleep_hours?.message} />
            </div>
            <div>
              <FormLabel htmlFor="energy_level">Energy (1-5)</FormLabel>
              <Input
                id="energy_level"
                type="number"
                step="1"
                min="1"
                max="5"
                {...register("energy_level", { valueAsNumber: true })}
                disabled={isSubmitting}
                error={Boolean(errors.energy_level)}
              />
              <FormMessage error={errors.energy_level?.message} />
            </div>
          </div>

          <div>
            <FormLabel htmlFor="stress_level">Stress Level (1-5)</FormLabel>
            <Input
              id="stress_level"
              type="number"
              step="1"
              min="1"
              max="5"
              {...register("stress_level", { valueAsNumber: true })}
              disabled={isSubmitting}
              error={Boolean(errors.stress_level)}
            />
            <FormMessage error={errors.stress_level?.message} />
          </div>

          <div>
            <FormLabel htmlFor="notes">Notes (Optional)</FormLabel>
            <Textarea
              id="notes"
              rows={3}
              {...register("notes")}
              placeholder="Any context for today's mood?"
              disabled={isSubmitting}
              error={Boolean(errors.notes)}
            />
            <FormMessage error={errors.notes?.message} />
          </div>
        </form>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-border/40 shrink-0">
          <Button type="button" variant="ghost" onClick={handleClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            type="button"
            variant="primary"
            isLoading={isSubmitting}
            onClick={handleSubmit(onSubmit)}
            className="bg-teal-600 hover:bg-teal-700"
          >
            {isEditMode ? "Save Changes" : "Save Check-in"}
          </Button>
        </div>
      </div>
    </div>
  );
};
