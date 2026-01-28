"use client";

import Link from "next/link";
import { TrendingUp } from "lucide-react";
import { Button } from "./Button";
import { ConnectWalletButton } from "@/features/wallet/components";

export function Header() {
  return (
    <header className="border-b border-slate-200 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-xl text-slate-900">Pluggd</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/portfolios">
              <Button variant="ghost">Thematic Funds</Button>
            </Link>
            <ConnectWalletButton />
          </div>
        </div>
      </div>
    </header>
  );
}
