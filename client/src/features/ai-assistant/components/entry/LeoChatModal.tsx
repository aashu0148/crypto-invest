"use client";

import { useState, useEffect } from "react";
import { Dialog, DialogContent } from "@/shared/components";
import { useChat, useExplainPortfolio } from "../../hooks";
import { ChatMessage } from "../../types";
import { ChatHeader, ChatInput, QuickActions } from "../common";
import { ChatMessagesView } from "../views";

interface LeoChatModalProps {
  portfolioSlug?: string;
  portfolioName?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function LeoChatModal({
  portfolioSlug,
  portfolioName,
  open,
  onOpenChange,
}: LeoChatModalProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");

  const { mutate: sendChat, isPending: isChatPending } = useChat();
  const { mutate: explain, isPending: isExplainPending } = useExplainPortfolio();

  const isPending = isChatPending || isExplainPending;

  useEffect(() => {
    if (open && messages.length === 0) {
      const greeting: ChatMessage = {
        id: "greeting",
        role: "assistant",
        content: portfolioName
          ? `Hi! I'm Leo, your crypto investment assistant. I can help you understand the **${portfolioName}** fund. Would you like me to explain what makes this fund special, or do you have specific questions?`
          : "Hi! I'm Leo, your crypto investment assistant. How can I help you today?",
        timestamp: new Date(),
      };
      setMessages([greeting]);
    }
  }, [open, portfolioName, messages.length]);

  const addAssistantMessage = (content: string) => {
    const assistantMessage: ChatMessage = {
      id: (Date.now() + 1).toString(),
      role: "assistant",
      content,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, assistantMessage]);
  };

  const addErrorMessage = (errorText: string) => {
    addAssistantMessage(errorText);
  };

  const handleSend = () => {
    if (!input.trim() || isPending) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: input,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");

    sendChat(
      { message: input, portfolioSlug },
      {
        onSuccess: (response) => addAssistantMessage(response.message),
        onError: () =>
          addErrorMessage(
            "I'm having trouble connecting right now. Please try again later."
          ),
      }
    );
  };

  const handleExplain = () => {
    if (!portfolioSlug || isPending) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: "Can you explain this fund to me?",
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);

    explain(portfolioSlug, {
      onSuccess: (response) => addAssistantMessage(response.explanation),
      onError: () =>
        addErrorMessage(
          "I'm having trouble generating an explanation right now. Please try again later."
        ),
    });
  };

  const handleClose = () => {
    setMessages([]);
    setInput("");
    onOpenChange(false);
  };

  const quickActions = portfolioSlug
    ? [
        { label: "Explain this fund", action: handleExplain },
        { label: "What are the risks?", action: () => setInput("What are the risks?") },
        { label: "Good for beginners?", action: () => setInput("Is this good for beginners?") },
      ]
    : [];

  const showQuickActions = portfolioSlug && messages.length <= 1;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-lg h-[600px] flex flex-col p-0">
        <ChatHeader />

        <ChatMessagesView messages={messages} isLoading={isPending} />

        {showQuickActions && (
          <div className="px-6 pb-2">
            <QuickActions actions={quickActions} disabled={isPending} />
          </div>
        )}

        <div className="px-6 pb-6 pt-2 border-t border-slate-100">
          <ChatInput
            value={input}
            onChange={setInput}
            onSend={handleSend}
            disabled={isPending}
          />
          <p className="text-xs text-slate-400 mt-2 text-center">
            Leo provides educational information only, not financial advice.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}

