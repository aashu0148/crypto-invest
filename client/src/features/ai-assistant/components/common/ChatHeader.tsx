"use client";

import { Sparkles } from "lucide-react";
import { DialogHeader, DialogTitle } from "@/shared/components";

export function ChatHeader() {
  return (
    <DialogHeader className="px-6 pt-6 pb-4 border-b border-slate-100">
      <DialogTitle className="flex items-center gap-2">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center">
          <Sparkles className="w-5 h-5 text-white" />
        </div>
        <div>
          <span>Leo AI</span>
          <p className="text-xs font-normal text-slate-500">
            Your crypto assistant
          </p>
        </div>
      </DialogTitle>
    </DialogHeader>
  );
}

