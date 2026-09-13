export type MoodEntrySource = "manual" | "journal_inferred" | "system";

export interface MoodEntry {
  id: string;
  user_id: string;
  entry_date: string;
  mood_score: number;
  energy_level?: number | null;
  stress_level?: number | null;
  sleep_hours?: number | null;
  source: MoodEntrySource;
  notes?: string | null;
  created_at: string;
  updated_at: string;
}

export interface MoodListResponse {
  items: MoodEntry[];
  next_cursor?: string | null;
  has_more: boolean;
  total_count: number;
}

export interface MoodEntryCreatePayload {
  entry_date?: string;
  mood_score: number;
  energy_level?: number | null;
  stress_level?: number | null;
  sleep_hours?: number | null;
  notes?: string | null;
}

export interface MoodEntryUpdatePayload {
  entry_date?: string;
  mood_score?: number | null;
  energy_level?: number | null;
  stress_level?: number | null;
  sleep_hours?: number | null;
  notes?: string | null;
}

export interface MoodQueryParams {
  start_date?: string;
  end_date?: string;
  mood_score?: number;
  cursor?: string;
  limit?: number;
}
