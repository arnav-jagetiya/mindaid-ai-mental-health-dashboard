import { apiClient } from "@/api/client";
import { ENDPOINTS } from "@/api/endpoints";
import { SuccessResponse } from "@/types/api";
import {
  MoodListResponse,
  MoodEntry,
  MoodEntryCreatePayload,
  MoodEntryUpdatePayload,
  MoodQueryParams,
} from "@/features/mood/types/mood";

export async function fetchMoods(params?: MoodQueryParams): Promise<MoodListResponse> {
  const response = await apiClient.get<SuccessResponse<MoodListResponse>>(ENDPOINTS.mood.base, {
    params,
  });
  return response.data.data;
}

export async function upsertMood(data: MoodEntryCreatePayload): Promise<MoodEntry> {
  const response = await apiClient.post<SuccessResponse<MoodEntry>>(ENDPOINTS.mood.base, data);
  return response.data.data;
}

export async function getMoodById(id: string): Promise<MoodEntry> {
  const response = await apiClient.get<SuccessResponse<MoodEntry>>(`${ENDPOINTS.mood.base}/${id}`);
  return response.data.data;
}

export async function updateMood(id: string, data: MoodEntryUpdatePayload): Promise<MoodEntry> {
  const response = await apiClient.put<SuccessResponse<MoodEntry>>(`${ENDPOINTS.mood.base}/${id}`, data);
  return response.data.data;
}

export async function deleteMood(id: string): Promise<{ deleted: boolean }> {
  const response = await apiClient.delete<SuccessResponse<{ deleted: boolean }>>(`${ENDPOINTS.mood.base}/${id}`);
  return response.data.data;
}
