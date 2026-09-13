export interface TagRead {
  id: string;
  name: string;
  created_at: string;
}

export interface JournalEntry {
  id: string;
  user_id: string;
  title?: string | null;
  content: string;
  mood_score?: number | null;
  word_count?: number;
  entry_date: string;
  tags: TagRead[] | string[];
  created_at: string;
  updated_at: string;
}

export interface JournalCreatePayload {
  entry_date?: string;
  title?: string;
  content: string;
  mood_score?: number | null;
  tags?: string[];
}

export interface JournalUpdatePayload {
  entry_date?: string;
  title?: string;
  content?: string;
  mood_score?: number | null;
  tags?: string[];
}

export interface JournalQueryParams {
  search?: string;
  mood_score?: number;
  start_date?: string;
  end_date?: string;
  tags?: string[];
  cursor?: string;
  limit?: number;
}

export interface JournalListResponse {
  items: JournalEntry[];
  next_cursor?: string | null;
  has_more: boolean;
  total_count: number;
}
