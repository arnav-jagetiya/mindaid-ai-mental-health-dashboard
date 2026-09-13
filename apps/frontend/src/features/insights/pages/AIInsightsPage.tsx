import React, { useState, useEffect, useRef } from "react";
import { Sparkles, Send, MessageSquare, AlertTriangle, Plus, History, Clock, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Textarea";
import { ChatMessage } from "@/features/ai/components/ChatMessage";
import { useChatMutation, useConversation, useConversations } from "@/features/ai/hooks/useAI";
import { useAuth } from "@/context/AuthContext";
import { Badge } from "@/components/ui/Badge";
import { ResourceCard } from "@/features/resources/components/ResourceCard";
import { useResources } from "@/features/resources/hooks/useResourceData";

const QUICK_PROMPTS = [
  "I'm feeling really stressed about exams.",
  "Can you guide me through a breathing exercise?",
  "I've been having trouble sleeping lately.",
  "Help me reflect on my mood this week.",
];

const AIInsightsPage: React.FC = () => {
  const { profile } = useAuth();
  const [input, setInput] = useState("");
  const [activeConversationId, setActiveConversationId] = useState<string | undefined>();
  const [localMessages, setLocalMessages] = useState<any[]>([]);
  const [hasInitialized, setHasInitialized] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  const { data: conversations } = useConversations();
  const { data: conversation, isLoading: isChatLoading } = useConversation(activeConversationId);
  const { mutate: sendMessage, isPending } = useChatMutation();
  const { data: resources } = useResources({ limit: 50 });

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Restore the most recent conversation by default upon entry
  useEffect(() => {
    if (!hasInitialized && conversations && conversations.length > 0) {
      setActiveConversationId(conversations[0].id);
      setHasInitialized(true);
    } else if (!hasInitialized && conversations && conversations.length === 0) {
      setHasInitialized(true);
    }
  }, [conversations, hasInitialized]);

  useEffect(() => {
    if (conversation?.messages) {
      setLocalMessages(conversation.messages);
    } else if (!activeConversationId) {
      setLocalMessages([]);
    }
  }, [conversation?.messages, activeConversationId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [localMessages, isPending]);

  const handleSend = (text: string) => {
    if (!text.trim() || isPending) return;

    const tempId = Date.now().toString();
    const newUserMsg = {
      id: tempId,
      role: "USER",
      content: text,
      created_at: new Date().toISOString(),
    };

    setLocalMessages((prev) => [...prev, newUserMsg]);
    setInput("");

    sendMessage(
      { message: text, conversation_id: activeConversationId },
      {
        onSuccess: (data) => {
          if (!activeConversationId) {
            setActiveConversationId(data.conversation_id);
          }
          const aiMsg = {
            id: tempId + "ai",
            role: "ASSISTANT",
            content: data.ai_response.message,
            created_at: new Date().toISOString(),
            _meta: data.ai_response,
          };
          setLocalMessages((prev) => [...prev, aiMsg]);
        },
        onError: () => {
          setLocalMessages((prev) => prev.filter(m => m.id !== tempId));
          setInput(text);
        }
      }
    );
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!input.trim() || isPending) return;
      handleSend(input);
    }
  };

  const handleNewChat = () => {
    setActiveConversationId(undefined);
    setLocalMessages([]);
    setInput("");
  };

  return (
    <div className="flex h-[calc(100vh-8rem)] gap-6 max-w-6xl mx-auto w-full">
      {/* History Sidebar */}
      {showHistory && (
        <div className="w-72 shrink-0 bg-surface rounded-[2.5rem] border border-border/40 p-5 flex flex-col h-full shadow-sm animate-in slide-in-from-left-4 overflow-hidden">
          <div className="flex items-center justify-between mb-6 px-2">
            <h3 className="font-bold text-text-primary text-lg">History</h3>
            <span className="text-xs font-semibold text-text-muted px-2 py-1 bg-surface-subtle rounded-full border border-border/60">
              {conversations?.length || 0}
            </span>
          </div>
          
          <div className="flex-1 overflow-y-auto space-y-2 pr-2 -mr-2">
            {conversations?.map((conv) => (
              <button
                key={conv.id}
                onClick={() => {
                  setActiveConversationId(conv.id);
                  if (window.innerWidth < 768) setShowHistory(false);
                }}
                className={`w-full text-left p-4 rounded-2xl transition-all border ${
                  activeConversationId === conv.id
                    ? "bg-surface-elevated border-border/60 shadow-sm"
                    : "bg-transparent border-transparent hover:bg-surface hover:border-border/40"
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-xs font-bold text-text-muted uppercase tracking-widest flex items-center gap-1.5">
                    <Clock className="w-3 h-3" />
                    {new Date(conv.updated_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                  </span>
                  {activeConversationId === conv.id && <ChevronRight className="w-3 h-3 text-text-muted" />}
                </div>
                <p className="text-sm font-semibold text-text-primary line-clamp-2 leading-snug">
                  {conv.title || "Reflection Session"}
                </p>
              </button>
            ))}
            
            {conversations?.length === 0 && (
              <div className="text-center py-10 px-4">
                <div className="w-10 h-10 mx-auto rounded-full bg-surface-subtle flex items-center justify-center text-text-muted mb-3 border border-border/60">
                  <MessageSquare className="w-4 h-4" />
                </div>
                <p className="text-sm font-semibold text-text-secondary">No previous sessions</p>
                <p className="text-[11px] text-text-muted font-medium mt-1">Start a new chat to begin.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col h-full bg-page min-w-0">
        {/* Header */}
        <div className="py-6 flex items-center justify-between shrink-0 px-2">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setShowHistory(!showHistory)}
              className={`p-2.5 rounded-xl border transition-all ${showHistory ? 'bg-surface-elevated border-border/60 text-text-primary shadow-sm' : 'bg-surface border-border/40 text-text-muted hover:text-text-primary hover:bg-surface-elevated'}`}
              aria-label="Toggle history"
            >
              <History className="w-5 h-5" />
            </button>
            <h2 className="text-2xl font-bold tracking-tight text-text-primary hidden sm:block">Reflection Space</h2>
            {profile?.ai_analysis_enabled && (
              <Badge variant="success" className="text-[10px] uppercase tracking-widest font-bold hidden md:inline-flex">Context Aware</Badge>
            )}
          </div>
          <Button onClick={handleNewChat} className="rounded-full bg-surface-elevated text-text-primary hover:bg-surface-subtle border border-border/40 shadow-sm transition-all gap-2">
            <Plus className="w-4 h-4" /> New Session
          </Button>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto px-2 py-8 rounded-[3rem] bg-surface-subtle border border-border/40 shadow-inner mb-6 relative">
          <div className="max-w-3xl mx-auto w-full h-full">
            {localMessages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-12 pb-12">
                <div className="space-y-4">
                  <div className="w-20 h-20 mx-auto bg-accent/10 text-accent rounded-full flex items-center justify-center mb-6 shadow-sm border border-accent/20">
                    <Sparkles className="w-8 h-8" />
                  </div>
                  <h3 className="text-3xl font-bold text-text-primary tracking-tight">
                    What's on your mind?
                  </h3>
                  <p className="text-lg text-text-secondary font-medium max-w-lg mx-auto">
                    I'm here to listen, offer support, or guide you through exercises. 
                    {profile?.ai_analysis_enabled && " I can also reflect on your recent entries."}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full px-4">
                  {QUICK_PROMPTS.map((prompt, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSend(prompt)}
                      className="text-left p-5 rounded-3xl border border-border/40 bg-surface hover:border-accent/40 hover:shadow-md transition-all duration-300 group"
                    >
                      <div className="flex items-center gap-3 text-sm font-semibold text-text-secondary group-hover:text-text-primary">
                        <MessageSquare className="w-4 h-4 text-accent/70 group-hover:text-accent transition-colors" />
                        {prompt}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="pb-8">
                {localMessages.map((msg, i) => (
                  <React.Fragment key={msg.id || i}>
                    <ChatMessage message={msg} />
                    {msg._meta?.safety_level === "CRISIS" && (
                      <div className="mb-10 p-6 md:p-8 bg-danger/10 border-2 border-danger/30 rounded-[2rem] w-full">
                        <div className="flex items-center gap-3 text-danger font-bold text-xl mb-3">
                          <AlertTriangle className="w-6 h-6" />
                          Immediate Support Needed
                        </div>
                        <p className="text-base text-danger/90 font-medium mb-6">
                          Your safety is important. Please connect with someone who can help immediately.
                        </p>
                        <div className="space-y-4">
                          {resources?.items?.filter((r: any) => msg._meta.resource_ids.includes(r.id)).map((r: any) => (
                            <ResourceCard key={r.id} resource={r} onClick={() => {}} />
                          ))}
                        </div>
                      </div>
                    )}
                    {msg._meta?.safety_level !== "CRISIS" && msg._meta?.resource_ids?.length > 0 && (
                      <div className="mb-10 space-y-4 w-full">
                        <p className="text-xs font-bold text-text-muted uppercase tracking-widest pl-2">Suggested Resources</p>
                        <div className="flex flex-col gap-4">
                          {resources?.items?.filter((r: any) => msg._meta.resource_ids.includes(r.id)).map((r: any) => (
                            <ResourceCard key={r.id} resource={r} onClick={() => {}} />
                          ))}
                        </div>
                      </div>
                    )}
                  </React.Fragment>
                ))}
                {isPending && (
                  <div className="flex justify-start mb-10 pl-6">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-accent/60 animate-bounce" style={{ animationDelay: "0ms" }}></span>
                      <span className="w-2.5 h-2.5 rounded-full bg-accent/60 animate-bounce" style={{ animationDelay: "150ms" }}></span>
                      <span className="w-2.5 h-2.5 rounded-full bg-accent/60 animate-bounce" style={{ animationDelay: "300ms" }}></span>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>
        </div>

        {/* Input Area */}
        <div className="shrink-0 relative px-2 sm:px-0">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Share your thoughts... (Shift+Enter for new line)"
            className="min-h-[72px] max-h-48 resize-none rounded-[2rem] py-5 pl-6 pr-16 bg-surface border border-border/60 shadow-sm focus-visible:ring-accent/40 text-base"
            disabled={isPending}
          />
          <Button
            onClick={() => handleSend(input)}
            disabled={!input.trim() || isPending}
            className="absolute right-4 sm:right-3 bottom-3 h-12 w-12 rounded-full bg-text-primary text-page hover:bg-text-secondary hover:scale-105 transition-all shadow-md flex items-center justify-center p-0"
          >
            <Send className="w-5 h-5 -ml-1" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default AIInsightsPage;
