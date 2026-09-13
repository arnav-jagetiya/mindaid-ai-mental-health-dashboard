import { z } from "zod";

export const generateInsightSchema = z.object({
  analysis_type: z.enum([
    "MOOD_TREND",
    "JOURNAL_SENTIMENT",
    "BURNOUT_RISK",
    "STRESS_PATTERN",
    "SLEEP_CORRELATION",
    "WEEKLY_SUMMARY",
    "MONTHLY_SUMMARY",
    "BEHAVIOR_CHANGE",
  ]).default("WEEKLY_SUMMARY"),
  period_days: z.number().int().min(1).max(90).default(7),
});

export type GenerateInsightSchemaType = z.infer<typeof generateInsightSchema>;
