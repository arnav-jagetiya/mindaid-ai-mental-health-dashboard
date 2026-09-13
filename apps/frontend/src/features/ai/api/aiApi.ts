import { apiClient } from "@/api/client";
import { ENDPOINTS } from "@/api/endpoints";
import { SuccessResponse } from "@/types/api";

export interface AIResponseData {
  message: string;
  suggestions: string[];
  resource_ids: string[];
  intent: string;
  safety_level: "LOW" | "ELEVATED" | "CRISIS";
  requires_human_support: boolean;
}

export interface ChatRequest {
  conversation_id?: string;
  message: string;
}

export interface ChatResponse {
  conversation_id: string;
  ai_response: AIResponseData;
}

export interface MessageRead {
  id: string;
  role: "USER" | "ASSISTANT" | "SYSTEM";
  content: string;
  created_at: string;
}

export interface ConversationRead {
  id: string;
  title: string | null;
  created_at: string;
  updated_at: string;
}

export interface ConversationDetail extends ConversationRead {
  messages: MessageRead[];
}

export const aiApi = {
  chat: async (data: ChatRequest): Promise<ChatResponse> => {
    const response = await apiClient.post<SuccessResponse<ChatResponse>>(
      ENDPOINTS.ai.chat,
      data
    );
    return response.data.data;
  },

  getConversations: async (): Promise<ConversationRead[]> => {
    const response = await apiClient.get<SuccessResponse<ConversationRead[]>>(
      ENDPOINTS.ai.conversations
    );
    return response.data.data;
  },

  getConversation: async (id: string): Promise<ConversationDetail> => {
    const response = await apiClient.get<SuccessResponse<ConversationDetail>>(
      ENDPOINTS.ai.conversationById(id)
    );
    return response.data.data;
  },

  deleteConversation: async (id: string): Promise<void> => {
    await apiClient.delete(ENDPOINTS.ai.conversationById(id));
  },
};
