import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useUpsertMoodMutation } from "@/features/mood/hooks/useMoodData";
import { moodEntrySchema, MoodEntrySchemaType } from "@/features/mood/schemas/moodSchema";
import { Button } from "@/components/ui/Button";
import { CloudRain, Cloud, SunMedium, Sun, Sparkles } from "lucide-react";

const getTodayFormatted = () => new Date().toISOString().split("T")[0];

const MOOD_STATES = [
  { score: 1, label: "Very Sad", emoji: "😞", color: "text-text-muted", bg: "bg-surface-elevated", border: "border-border/60", activeColor: "text-danger", activeBg: "bg-danger/10", activeBorder: "border-danger/30" },
  { score: 2, label: "Sad",      emoji: "🙁", color: "text-text-muted", bg: "bg-surface-elevated", border: "border-border/60", activeColor: "text-warning", activeBg: "bg-warning/10", activeBorder: "border-warning/30" },
  { score: 3, label: "Neutral",  emoji: "😐", color: "text-text-muted", bg: "bg-surface-elevated", border: "border-border/60", activeColor: "text-accent", activeBg: "bg-accent/10", activeBorder: "border-accent/30" },
  { score: 4, label: "Good",     emoji: "🙂", color: "text-text-muted", bg: "bg-surface-elevated", border: "border-border/60", activeColor: "text-info", activeBg: "bg-info/10", activeBorder: "border-info/30" },
  { score: 5, label: "Very Good",emoji: "😌", color: "text-text-muted", bg: "bg-surface-elevated", border: "border-border/60", activeColor: "text-success", activeBg: "bg-success/10", activeBorder: "border-success/30" },
];

export const DailyCheckIn: React.FC = () => {
  const [isExpanded, setIsExpanded] = useState(false);
  const upsertMutation = useUpsertMoodMutation();

  const { register, handleSubmit, watch, setValue, reset, formState: { isSubmitting } } = useForm<MoodEntrySchemaType>({
    resolver: zodResolver(moodEntrySchema),
    defaultValues: {
      entry_date: getTodayFormatted(),
      mood_score: 3,
      energy_level: 3,
      stress_level: 3,
      sleep_hours: 7.0,
      notes: null,
    },
  });

  const moodScore = watch("mood_score");

  const onSubmit = async (data: MoodEntrySchemaType) => {
    try {
      await upsertMutation.mutateAsync(data);
      setIsExpanded(false);
      reset({ ...data, entry_date: getTodayFormatted() });
    } catch (e) {}
  };

  return (
    <div className="bg-surface rounded-[2.5rem] border border-border/40 p-8 md:p-12 shadow-sm text-center max-w-4xl mx-auto mb-12">
      <h2 className="text-3xl md:text-4xl font-bold text-text-primary tracking-tight mb-2">How are you feeling today?</h2>
      <p className="text-text-secondary font-medium mb-10">Take a moment to check in with yourself.</p>

      <form onSubmit={handleSubmit(onSubmit)} className="max-w-2xl mx-auto">
        <div className="w-full flex justify-between items-end gap-2 px-2 md:px-8 mb-10">
          {MOOD_STATES.map((m) => {
            const isSelected = moodScore === m.score;
            return (
              <div key={m.score} className="flex flex-col items-center gap-3 relative">
                <button
                  type="button"
                  onClick={() => {
                    setValue("mood_score", m.score, { shouldDirty: true });
                    if (!isExpanded) setIsExpanded(true);
                  }}
                  className={`flex flex-col items-center justify-center w-14 h-14 md:w-16 md:h-16 rounded-full transition-all duration-300 border shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                    isSelected 
                      ? `${m.activeBg} ${m.activeBorder} ${m.activeColor} scale-110 shadow-md ring-4 ring-text-muted/5` 
                      : `${m.bg} ${m.border} ${m.color} hover:bg-surface-subtle hover:scale-105 hover:-translate-y-1`
                  }`}
                >
                  <span className={`text-2xl md:text-3xl ${isSelected ? 'opacity-100' : 'opacity-70'} grayscale-[0.2] transition-all duration-300`}>{m.emoji}</span>
                </button>
                <span 
                  className={`text-[10px] md:text-xs font-semibold text-center transition-opacity duration-300 absolute -bottom-6 w-[120%] ${
                    isSelected ? 'text-text-primary opacity-100' : 'text-text-muted opacity-0 md:opacity-100'
                  }`}
                >
                  {m.label}
                </span>
              </div>
            );
          })}
        </div>

        {isExpanded && (
          <div className="animate-in fade-in slide-in-from-top-4 duration-500 text-left space-y-6 mt-12 p-6 bg-surface-subtle rounded-3xl border border-border/40">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-widest text-text-muted mb-2">Sleep (Hours)</label>
                <input
                  type="number"
                  step="0.5"
                  className="w-full px-4 py-3 rounded-2xl border border-border/40 bg-surface text-text-primary focus:outline-none focus:border-accent/40 focus:ring-1 focus:ring-accent/40"
                  {...register("sleep_hours", { valueAsNumber: true })}
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-widest text-text-muted mb-2">Energy (1-5)</label>
                <input
                  type="number"
                  step="1"
                  min="1"
                  max="5"
                  className="w-full px-4 py-3 rounded-2xl border border-border/40 bg-surface text-text-primary focus:outline-none focus:border-accent/40 focus:ring-1 focus:ring-accent/40"
                  {...register("energy_level", { valueAsNumber: true })}
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-widest text-text-muted mb-2">Stress (1-5)</label>
                <input
                  type="number"
                  step="1"
                  min="1"
                  max="5"
                  className="w-full px-4 py-3 rounded-2xl border border-border/40 bg-surface text-text-primary focus:outline-none focus:border-accent/40 focus:ring-1 focus:ring-accent/40"
                  {...register("stress_level", { valueAsNumber: true })}
                />
              </div>
            </div>
            
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-widest text-text-muted mb-2">Notes</label>
              <textarea
                className="w-full px-4 py-3 rounded-2xl border border-border/40 bg-surface text-text-primary focus:outline-none focus:border-accent/40 focus:ring-1 focus:ring-accent/40 resize-none h-24"
                placeholder="Any thoughts about today?"
                {...register("notes")}
              />
            </div>

            <Button
              type="submit"
              className="w-full bg-text-primary hover:bg-text-secondary text-page font-bold rounded-xl py-6 transition-all duration-300"
              isLoading={isSubmitting}
            >
              Save Check-in
            </Button>
          </div>
        )}
      </form>
    </div>
  );
};
