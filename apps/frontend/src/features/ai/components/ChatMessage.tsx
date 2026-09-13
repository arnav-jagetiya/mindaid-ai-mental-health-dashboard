import React from "react";
import { MessageRead } from "../api/aiApi";

interface ChatMessageProps {
  message: MessageRead;
  isError?: boolean;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({ message, isError }) => {
  const isUser = message.role === "USER";

  return (
    <div className={`flex w-full mb-10 ${isUser ? "justify-end" : "justify-start"}`}>
      <div className={`flex flex-col ${isUser ? "items-end" : "items-start"} w-full md:max-w-[85%]`}>
        <div className={`px-6 py-5 rounded-[2rem] text-lg font-medium leading-relaxed tracking-wide ${isUser ? "bg-surface-elevated text-text-primary border border-border/40 shadow-sm" : isError ? "bg-danger/10 text-danger border border-danger/20" : "bg-transparent text-text-primary"}`}>
          <div className="whitespace-pre-wrap">
            {message.content}
          </div>
        </div>
      </div>
    </div>
  );
};
