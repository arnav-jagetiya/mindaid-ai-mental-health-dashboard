import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { aiApi, ChatRequest, ChatResponse, ConversationDetail, ConversationRead } from "../api/aiApi";
import { toast } from "sonner";

export const AI_QUERY_KEYS = {
  conversations: ["ai", "conversations"] as const,
  conversation: (id: string) => ["ai", "conversation", id] as const,
};

export function useChatMutation() {
  const queryClient = useQueryClient();

  return useMutation<ChatResponse, Error, ChatRequest>({
    mutationFn: aiApi.chat,
    onSuccess: (data) => {
      // Invalidate both conversation list and specific conversation to refresh
      queryClient.invalidateQueries({ queryKey: AI_QUERY_KEYS.conversations });
      if (data.conversation_id) {
        queryClient.invalidateQueries({
          queryKey: AI_QUERY_KEYS.conversation(data.conversation_id),
        });
      }
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || error.message || "Failed to send message";
      toast.error(message);
    },
  });
}

export function useConversations() {
  return useQuery<ConversationRead[], Error>({
    queryKey: AI_QUERY_KEYS.conversations,
    queryFn: aiApi.getConversations,
  });
}

export function useConversation(id?: string) {
  return useQuery<ConversationDetail, Error>({
    queryKey: AI_QUERY_KEYS.conversation(id!),
    queryFn: () => aiApi.getConversation(id!),
    enabled: !!id,
  });
}

export function useDeleteConversation() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: aiApi.deleteConversation,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: AI_QUERY_KEYS.conversations });
      toast.success("Conversation deleted");
    },
    onError: () => {
      toast.error("Failed to delete conversation");
    },
  });
}
