export interface ResourceCategory {
  id: string;
  name: string;
  display_name: string;
  icon?: string | null;
}

export interface Resource {
  id: string;
  slug: string;
  title: string;
  description: string;
  content_type: "ARTICLE" | "VIDEO" | "HELPLINE" | "EXERCISE" | "MEDITATION";
  source: "OFFICIAL" | "WHO" | "NIMHANS" | "INTERNAL" | "AI";
  category: ResourceCategory;
  url?: string | null;
  language: string;
  estimated_read_time_minutes?: number | null;
  thumbnail_url?: string | null;
  is_featured: boolean;
  published_at: string;
}

export interface ResourceListResponse {
  items: Resource[];
  next_cursor?: string | null;
  has_more: boolean;
  total_count: number;
}

export interface ResourceQueryParams {
  category?: string;
  language?: string;
  content_type?: "ARTICLE" | "VIDEO" | "HELPLINE" | "EXERCISE" | "MEDITATION";
  source?: "OFFICIAL" | "WHO" | "NIMHANS" | "INTERNAL" | "AI";
  is_featured?: boolean;
  search?: string;
  tags?: string[];
  cursor?: string;
  limit?: number;
}
