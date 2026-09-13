import { z } from "zod";

export const moodEntrySchema = z.object({
  entry_date: z.string().optional(),
  mood_score: z.number().int().min(1, "Mood score required").max(5),
  energy_level: z.number().int().min(1).max(5).optional().nullable(),
  stress_level: z.number().int().min(1).max(5).optional().nullable(),
  sleep_hours: z
    .number()
    .min(0, "Sleep cannot be negative")
    .max(24, "Sleep cannot exceed 24 hours")
    .step(0.5, "Must be in 0.5 hour increments")
    .optional()
    .nullable(),
  notes: z
    .string()
    .max(500, "Notes cannot exceed 500 characters")
    .optional()
    .nullable()
    .transform((v) => (v?.trim() ? v.trim() : null)),
});

export type MoodEntrySchemaType = z.infer<typeof moodEntrySchema>;
