"use client";

import { useState, useEffect, useRef } from "react";
import { Loader2, Server, Zap } from "lucide-react";
import { apiClient } from "@/shared/utils";

const WAKE_UP_MESSAGES = [
  "Waking up the servers...",
  "Brewing some coffee for the backend...",
  "Spinning up the engines...",
  "Almost there, hang tight...",
  "Servers are stretching...",
];

export function ServerWakeUp() {
  const [showOverlay, setShowOverlay] = useState(false);
  const [isServerAwake, setIsServerAwake] = useState(false);
  const [messageIndex, setMessageIndex] = useState(0);
  const [dots, setDots] = useState("");
  const isMountedRef = useRef(true);

  // Main effect: Server health check + delay timer
  useEffect(() => {
    isMountedRef.current = true;

    const checkServer = async () => {
      try {
        await apiClient.get("/health", { timeout: 5000 });
        if (isMountedRef.current) {
          setIsServerAwake(true);
          setShowOverlay(false);
        }
      } catch {
        // Server not responding yet, keep checking
      }
    };

    // Initial check
    checkServer();

    // Show overlay after 4 seconds if server isn't awake
    const delayTimer = setTimeout(() => {
      if (isMountedRef.current && !isServerAwake) {
        setShowOverlay(true);
      }
    }, 4000);

    // Keep checking every 3 seconds
    const checkInterval = setInterval(() => {
      if (isMountedRef.current && !isServerAwake) {
        checkServer();
      }
    }, 3000);

    return () => {
      isMountedRef.current = false;
      clearTimeout(delayTimer);
      clearInterval(checkInterval);
    };
  }, [isServerAwake]);

  // Animation effect: Rotate messages + animate dots (combined)
  useEffect(() => {
    if (!showOverlay) return;

    // Message rotation every 4 seconds
    const messageInterval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % WAKE_UP_MESSAGES.length);
    }, 4000);

    // Dots animation every 500ms
    const dotsInterval = setInterval(() => {
      setDots((prev) => (prev.length >= 3 ? "" : prev + "."));
    }, 500);

    return () => {
      clearInterval(messageInterval);
      clearInterval(dotsInterval);
    };
  }, [showOverlay]);

  if (!showOverlay || isServerAwake) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center">
      {/* Blurred backdrop */}
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" />

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center gap-6 p-8 max-w-md text-center">
        {/* Animated server icon */}
        <div className="relative">
          <div className="absolute inset-0 animate-ping">
            <div className="w-24 h-24 rounded-full bg-emerald-500/20" />
          </div>
          <div className="relative w-24 h-24 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-2xl shadow-emerald-500/30">
            <Server className="w-10 h-10 text-white" />
          </div>
          <div className="absolute -right-1 -bottom-1 w-8 h-8 rounded-full bg-amber-500 flex items-center justify-center animate-bounce shadow-lg">
            <Zap className="w-4 h-4 text-white" />
          </div>
        </div>

        {/* Message */}
        <div className="space-y-3">
          <h2 className="text-2xl font-bold text-white">
            {WAKE_UP_MESSAGES[messageIndex]}
          </h2>
          <p className="text-slate-300 text-sm leading-relaxed">
            Our servers take a quick nap when idle. <br />
            This usually takes{" "}
            <span className="text-emerald-400 font-semibold">
              30-60 seconds
            </span>
            .
          </p>
        </div>

        {/* Loading indicator */}
        <div className="flex items-center gap-3 text-slate-400">
          <Loader2 className="w-5 h-5 animate-spin text-emerald-500" />
          <span className="text-sm font-mono">
            Connecting{dots.padEnd(3, "\u00A0")}
          </span>
        </div>

        {/* Progress dots */}
        <div className="flex gap-2">
          {[0, 1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="w-2 h-2 rounded-full bg-emerald-500/30 animate-pulse"
              style={{
                animationDelay: `${i * 200}ms`,
                animationDuration: "1.5s",
              }}
            />
          ))}
        </div>

        {/* Tip */}
        <p className="text-xs text-slate-500 mt-4">
          💡 Tip: The app will be faster on subsequent visits
        </p>
      </div>
    </div>
  );
}
