"use client";

import { Wallet, ExternalLink } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/shared/components";
import { useWallet } from "../hooks";

interface WalletConnectModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConnect?: () => void;
}

export function WalletConnectModal({
  open,
  onOpenChange,
  onConnect,
}: WalletConnectModalProps) {
  const { connect, isConnecting } = useWallet();

  const handleConnect = () => {
    connect();
    onConnect?.();
  };

  const isMetaMaskInstalled =
    typeof window !== "undefined" && window.ethereum?.isMetaMask;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Wallet className="w-5 h-5 text-emerald-600" />
            Connect Wallet
          </DialogTitle>
          <DialogDescription>
            Connect your wallet to start investing in thematic crypto funds.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-3 py-4">
          <button
            onClick={handleConnect}
            disabled={isConnecting}
            className="flex items-center gap-4 p-4 rounded-xl border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/50 transition-all text-left disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span className="text-3xl">🦊</span>
            <div className="flex-1">
              <p className="font-medium text-slate-900">MetaMask</p>
              <p className="text-sm text-slate-500">
                {isConnecting
                  ? "Connecting..."
                  : "Connect using browser extension"}
              </p>
            </div>
          </button>

          {!isMetaMaskInstalled && (
            <a
              href="https://metamask.io/download/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-700 text-sm hover:bg-amber-100 transition-colors"
            >
              <span>Don&apos;t have MetaMask? Install it here</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          )}
        </div>

        <div className="text-center">
          <p className="text-xs text-slate-400">
            By connecting, you agree to our Terms of Service and Privacy Policy.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
