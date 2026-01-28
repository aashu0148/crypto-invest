"use client";

import { useState } from "react";
import {
  Wallet,
  ChevronDown,
  LogOut,
  Copy,
  Check,
  PieChart,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/shared/components";
import { shortenAddress } from "@/shared/utils";
import { useWallet } from "../hooks";
import { WalletConnectModal } from "./WalletConnectModal";

export function ConnectWalletButton() {
  const { address, isConnected, isConnecting, chainName, disconnect } =
    useWallet();
  const [showDropdown, setShowDropdown] = useState(false);
  const [showWalletModal, setShowWalletModal] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (address) {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (isConnected && address) {
    return (
      <div className="relative">
        <Button
          variant="outline"
          onClick={() => setShowDropdown(!showDropdown)}
          className="flex items-center gap-2"
        >
          <div className="w-2 h-2 rounded-full bg-emerald-500" />
          <span>{shortenAddress(address)}</span>
          <ChevronDown className="w-4 h-4" />
        </Button>

        {showDropdown && (
          <>
            <div
              className="fixed inset-0 z-40"
              onClick={() => setShowDropdown(false)}
            />
            <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-lg border border-slate-200 py-2 z-50">
              <div className="px-4 py-2 border-b border-slate-100">
                <p className="text-xs text-slate-500">Connected wallet</p>
                <p className="text-sm font-medium text-slate-900 truncate">
                  {address}
                </p>
                {chainName && (
                  <p className="text-xs text-emerald-600 mt-1">{chainName}</p>
                )}
              </div>

              <Link
                href="/holdings"
                onClick={() => setShowDropdown(false)}
                className="w-full px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2"
              >
                <PieChart className="w-4 h-4" />
                My Holdings
              </Link>

              <button
                onClick={handleCopy}
                className="w-full px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2"
              >
                {copied ? (
                  <Check className="w-4 h-4 text-emerald-500" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
                {copied ? "Copied!" : "Copy address"}
              </button>

              <button
                onClick={() => {
                  disconnect();
                  setShowDropdown(false);
                }}
                className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                Disconnect
              </button>
            </div>
          </>
        )}
      </div>
    );
  }

  return (
    <>
      <Button
        onClick={() => setShowWalletModal(true)}
        disabled={isConnecting}
        loading={isConnecting}
        className="flex items-center gap-2"
      >
        <Wallet className="w-4 h-4" />
        {isConnecting ? "Connecting..." : "Connect Wallet"}
      </Button>

      <WalletConnectModal
        open={showWalletModal}
        onOpenChange={setShowWalletModal}
        onConnect={() => setShowWalletModal(false)}
      />
    </>
  );
}
