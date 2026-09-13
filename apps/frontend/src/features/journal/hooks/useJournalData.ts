import { useQuery, useMutation, useQueryClient, useInfiniteQuery } from "@tanstack/react-query";
import {
  fetchJournals,
  createJournal,
  getJournalById,
  updateJournal,
  deleteJournal,
  fetchJournalTags,
} from "@/features/journal/api/journalApi";
import {
  JournalQueryParams,
  JournalUpdatePayload,
} from "@/features/journal/types/journal";
import { toast } from "sonner";
import { extractErrorMessage } from "@/utils/error";

/**
 * Standardized query key factory for Journal queries.
 */
export const journalKeys = {
  all: ["journal"] as const,
  lists: () => [...journalKeys.all, "list"] as const,
  list: (params?: JournalQueryParams) => [...journalKeys.lists(), params] as const,
  details: () => [...journalKeys.all, "detail"] as const,
  detail: (id: string) => [...journalKeys.details(), id] as const,
  tags: () => [...journalKeys.all, "tags"] as const,
};

/**
 * Hook to fetch paginated journal entries list with optional query parameters.
 */
export function useJournals(params?: JournalQueryParams) {
  return useQuery({
    queryKey: journalKeys.list(params),
    queryFn: () => fetchJournals(params),
  });
}

/**
 * Hook to fetch infinite paginated journal entries (cursor-based).
 */
export function useInfiniteJournals(params?: Omit<JournalQueryParams, "cursor">) {
  return useInfiniteQuery({
    queryKey: journalKeys.list(params),
    queryFn: ({ pageParam }) => fetchJournals({ ...params, cursor: pageParam as string | undefined }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => (lastPage.has_more ? lastPage.next_cursor : undefined),
  });
}

/**
 * Hook to fetch a single journal entry by ID.
 */
export function useJournal(id?: string) {
  return useQuery({
    queryKey: journalKeys.detail(id || ""),
    queryFn: () => getJournalById(id!),
    enabled: Boolean(id),
  });
}

/**
 * Hook to fetch user's unique tags across all journal entries.
 */
export function useJournalTags() {
  return useQuery({
    queryKey: journalKeys.tags(),
    queryFn: fetchJournalTags,
  });
}

/**
 * Mutation hook to create a new journal entry.
 */
export function useCreateJournalMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createJournal,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: journalKeys.all });
      toast.success("Journal reflection saved!");
    },
    onError: (error) => {
      toast.error(extractErrorMessage(error));
    },
  });
}

/**
 * Mutation hook to update an existing journal entry by ID.
 */
export function useUpdateJournalMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: JournalUpdatePayload }) =>
      updateJournal(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: journalKeys.all });
      queryClient.invalidateQueries({ queryKey: journalKeys.detail(variables.id) });
      toast.success("Journal reflection updated!");
    },
    onError: (error) => {
      toast.error(extractErrorMessage(error));
    },
  });
}

/**
 * Mutation hook to soft-delete a journal entry by ID.
 */
export function useDeleteJournalMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteJournal(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: journalKeys.all });
      toast.success("Journal reflection deleted!");
    },
    onError: (error) => {
      toast.error(extractErrorMessage(error));
    },
  });
}
