import { apiClient } from "@/api/client";
import { ENDPOINTS } from "@/api/endpoints";
import { SuccessResponse } from "@/types/api";
import {
  JournalListResponse,
  JournalEntry,
  TagRead,
  JournalCreatePayload,
  JournalUpdatePayload,
  JournalQueryParams,
} from "@/features/journal/types/journal";

/**
 * Fetch paginated list of user's journal entries with optional search and filters.
 */
export async function fetchJournals(params?: JournalQueryParams): Promise<JournalListResponse> {
  const response = await apiClient.get<SuccessResponse<JournalListResponse>>(ENDPOINTS.journal.base, {
    params,
    paramsSerializer: {
      indexes: null, // Ensures arrays are serialized as tags=a&tags=b instead of tags[]=a&tags[]=b
    },
  });
  return response.data.data;
}

/**
 * Create a new journal reflection entry.
 */
export async function createJournal(data: JournalCreatePayload): Promise<JournalEntry> {
  const response = await apiClient.post<SuccessResponse<JournalEntry>>(ENDPOINTS.journal.base, data);
  return response.data.data;
}

/**
 * Fetch a single journal entry by ID.
 */
export async function getJournalById(id: string): Promise<JournalEntry> {
  const response = await apiClient.get<SuccessResponse<JournalEntry>>(ENDPOINTS.journal.bySlugOrId(id));
  return response.data.data;
}

/**
 * Update an existing journal entry by ID.
 */
export async function updateJournal(id: string, data: JournalUpdatePayload): Promise<JournalEntry> {
  const response = await apiClient.put<SuccessResponse<JournalEntry>>(ENDPOINTS.journal.bySlugOrId(id), data);
  return response.data.data;
}

/**
 * Soft-delete a journal entry by ID.
 */
export async function deleteJournal(id: string): Promise<{ deleted: boolean }> {
  const response = await apiClient.delete<SuccessResponse<{ deleted: boolean }>>(ENDPOINTS.journal.bySlugOrId(id));
  return response.data.data;
}

/**
 * Fetch all unique tags created by the current user across their journal entries.
 */
export async function fetchJournalTags(): Promise<TagRead[]> {
  const response = await apiClient.get<SuccessResponse<TagRead[]>>(ENDPOINTS.journal.tags);
  return response.data.data;
}
