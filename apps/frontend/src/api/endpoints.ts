export const API_PREFIX = "/api/v1";

export const ENDPOINTS = {
  auth: {
    login: `${API_PREFIX}/auth/login`,
    register: `${API_PREFIX}/auth/register`,
    refresh: `${API_PREFIX}/auth/refresh`,
    logout: `${API_PREFIX}/auth/logout`,
    me: `${API_PREFIX}/auth/me`,
  },
  profile: {
    base: `${API_PREFIX}/profile`,
    preferences: `${API_PREFIX}/profile/preferences`,
    notifications: `${API_PREFIX}/profile/notifications`,
  },
  journal: {
    base: `${API_PREFIX}/journals`,
    tags: `${API_PREFIX}/journals/tags/all`,
    bySlugOrId: (slugOrId: string) => `${API_PREFIX}/journals/${slugOrId}`,
  },
  mood: {
    base: `${API_PREFIX}/moods`,
    analytics: `${API_PREFIX}/moods/analytics`,
    byDate: (date: string) => `${API_PREFIX}/moods/date/${date}`,
  },
  resources: {
    base: `${API_PREFIX}/resources`,
    categories: `${API_PREFIX}/resources/categories`,
    bySlugOrId: (slugOrId: string) => `${API_PREFIX}/resources/${slugOrId}`,
  },
  insights: {
    latest: `${API_PREFIX}/insights/latest`,
    history: `${API_PREFIX}/insights`,
    generate: `${API_PREFIX}/insights/generate`,
    byId: (id: string) => `${API_PREFIX}/insights/${id}`,
  },
  ai: {
    chat: `${API_PREFIX}/ai/chat`,
    conversations: `${API_PREFIX}/ai/conversations`,
    conversationById: (id: string) => `${API_PREFIX}/ai/conversations/${id}`,
  },
  dashboard: {
    summary: `${API_PREFIX}/dashboard/summary`,
  },
};
