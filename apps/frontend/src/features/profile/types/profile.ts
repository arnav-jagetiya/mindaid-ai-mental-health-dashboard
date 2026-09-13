import { UserProfile, PreferredTheme } from "@/types/user";

export interface ProfileUpdatePayload {
  first_name?: string;
  last_name?: string | null;
  bio?: string | null;
  avatar_url?: string | null;
  timezone?: string;
  preferred_language?: string;
}

export interface PreferencesUpdatePayload {
  preferred_theme?: PreferredTheme;
  ai_analysis_enabled?: boolean;
  anonymous_analytics_enabled?: boolean;
}

export interface NotificationsUpdatePayload {
  notifications_enabled?: boolean;
  daily_journal_reminder?: boolean;
  daily_mood_reminder?: boolean;
  reminder_time?: string;
}
