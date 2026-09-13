import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchProfile, updateProfile, updatePreferences } from "@/features/profile/api/profileApi";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { extractErrorMessage } from "@/utils/error";

export function useProfile() {
  return useQuery({
    queryKey: ["profile", "current"],
    queryFn: fetchProfile,
  });
}

export function useUpdateProfileMutation() {
  const queryClient = useQueryClient();
  const { updateUserProfileState } = useAuth();

  return useMutation({
    mutationFn: updateProfile,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      updateUserProfileState(data, false);
      toast.success("Profile updated successfully!");
    },
    onError: (error) => {
      toast.error(extractErrorMessage(error));
    },
  });
}

export function useUpdatePreferencesMutation() {
  const queryClient = useQueryClient();
  const { updateUserProfileState } = useAuth();

  return useMutation({
    mutationFn: updatePreferences,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      updateUserProfileState(data, true);
      toast.success("Preferences updated!");
    },
    onError: (error) => {
      toast.error(extractErrorMessage(error));
    },
  });
}
