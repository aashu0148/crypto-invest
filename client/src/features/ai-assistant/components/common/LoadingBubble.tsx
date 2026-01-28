"use client";

import { Bot, Loader2 } from "lucide-react";

export function LoadingBubble() {
  return (
    <div className="flex gap-3">
      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center shrink-0">
        <Bot className="w-4 h-4 text-white" />
      </div>
      <div className="bg-slate-100 rounded-2xl px-4 py-3">
        <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
      </div>
    </div>
  );
}

