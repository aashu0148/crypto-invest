"use client";

import { Bot, User } from "lucide-react";
import { cn } from "@/shared/utils";
import { ChatMessage } from "../../types";
import { MarkdownContent } from "./MarkdownContent";

interface MessageBubbleProps {
  message: ChatMessage;
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const isAssistant = message.role === "assistant";

  return (
    <div className={cn("flex gap-3", !isAssistant && "flex-row-reverse")}>
      <div
        className={cn(
          "w-8 h-8 rounded-full flex items-center justify-center shrink-0",
          isAssistant
            ? "bg-gradient-to-br from-emerald-400 to-emerald-600"
            : "bg-slate-200"
        )}
      >
        {isAssistant ? (
          <Bot className="w-4 h-4 text-white" />
        ) : (
          <User className="w-4 h-4 text-slate-600" />
        )}
      </div>
      <div
        className={cn(
          "rounded-2xl px-4 py-3 max-w-[80%]",
          isAssistant
            ? "bg-slate-100 text-slate-900"
            : "bg-emerald-600 text-white"
        )}
      >
        {isAssistant ? (
          <MarkdownContent content={message.content} className="prose-slate" />
        ) : (
          <p className="text-sm whitespace-pre-wrap">{message.content}</p>
        )}
      </div>
    </div>
  );
}
