import { useQuery, useMutation, useQueryClient, useInfiniteQuery } from "@tanstack/react-query";
import {
  fetchMoods,
  upsertMood,
  updateMood,
  deleteMood,
  getMoodById,
} from "@/features/mood/api/moodApi";
import { toast } from "sonner";
import { extractErrorMessage } from "@/utils/error";
import { MoodQueryParams } from "@/features/mood/types/mood";

export const moodKeys = {
  all: ["mood"] as const,
  lists: () => [...moodKeys.all, "list"] as const,
  list: (filters?: MoodQueryParams) => [...moodKeys.lists(), { ...filters }] as const,
  details: () => [...moodKeys.all, "detail"] as const,
  detail: (id: string) => [...moodKeys.details(), id] as const,
};

export function useMoods(params?: Omit<MoodQueryParams, "cursor">) {
  return useQuery({
    queryKey: moodKeys.list(params),
    queryFn: () => fetchMoods(params),
  });
}

export function useInfiniteMoods(params?: Omit<MoodQueryParams, "cursor">) {
  return useInfiniteQuery({
    queryKey: moodKeys.list(params),
    queryFn: ({ pageParam }) => fetchMoods({ ...params, cursor: pageParam as string | undefined }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => (lastPage.has_more ? lastPage.next_cursor : undefined),
  });
}

export function useMood(id?: string) {
  return useQuery({
    queryKey: moodKeys.detail(id!),
    queryFn: () => getMoodById(id!),
    enabled: !!id,
  });
}

export function useUpsertMoodMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: upsertMood,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: moodKeys.lists() });
      toast.success("Mood check-in saved successfully.");
    },
    onError: (error) => {
      toast.error(extractErrorMessage(error));
    },
  });
}

export function useUpdateMoodMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Parameters<typeof updateMood>[1] }) =>
      updateMood(id, data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: moodKeys.lists() });
      queryClient.setQueryData(moodKeys.detail(data.id), data);
      toast.success("Mood check-in updated.");
    },
    onError: (error) => {
      toast.error(extractErrorMessage(error));
    },
  });
}

export function useDeleteMoodMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteMood,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: moodKeys.lists() });
      toast.success("Mood check-in deleted.");
    },
    onError: (error) => {
      toast.error(extractErrorMessage(error));
    },
  });
}
