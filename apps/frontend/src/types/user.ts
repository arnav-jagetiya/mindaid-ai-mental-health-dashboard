export type PreferredTheme = "LIGHT" | "DARK" | "SYSTEM";

export interface User {
  id: string;
  email: string;
  full_name: string;
  timezone: string;
  is_active: boolean;
  is_email_verified: boolean;
  created_at: string;
  updated_at: string;
}

export interface UserProfile {
  user_id: string;
  first_name: string;
  last_name?: string | null;
  display_name: string;
  bio?: string | null;
  avatar_url?: string | null;
  timezone: string;
  preferred_language: string;
  onboarding_completed: boolean;
  notifications_enabled: boolean;
  daily_journal_reminder: boolean;
  daily_mood_reminder: boolean;
  reminder_time: string;
  ai_analysis_enabled: boolean;
  anonymous_analytics_enabled: boolean;
  preferred_theme: PreferredTheme;
  created_at: string;
  updated_at: string;
}
