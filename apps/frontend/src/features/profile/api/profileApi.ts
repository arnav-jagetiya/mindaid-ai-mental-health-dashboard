import { apiClient } from "@/api/client";
import { ENDPOINTS } from "@/api/endpoints";
import { SuccessResponse } from "@/types/api";
import { UserProfile } from "@/types/user";
import { ProfileUpdatePayload, PreferencesUpdatePayload, NotificationsUpdatePayload } from "@/features/profile/types/profile";

export async function fetchProfile(): Promise<UserProfile> {
  const response = await apiClient.get<SuccessResponse<UserProfile>>(ENDPOINTS.profile.base);
  return response.data.data;
}

export async function updateProfile(payload: ProfileUpdatePayload): Promise<UserProfile> {
  const response = await apiClient.patch<SuccessResponse<UserProfile>>(ENDPOINTS.profile.base, payload);
  return response.data.data;
}

export async function updatePreferences(payload: PreferencesUpdatePayload): Promise<UserProfile> {
  const response = await apiClient.patch<SuccessResponse<UserProfile>>(ENDPOINTS.profile.preferences, payload);
  return response.data.data;
}

export async function updateNotifications(payload: NotificationsUpdatePayload): Promise<UserProfile> {
  const response = await apiClient.patch<SuccessResponse<UserProfile>>(ENDPOINTS.profile.notifications, payload);
  return response.data.data;
}
