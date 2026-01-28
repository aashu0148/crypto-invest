"use client";

import { useEffect } from "react";
import { useAccount, useConnect, useDisconnect, useChainId } from "wagmi";
import { injected } from "wagmi/connectors";
import { CHAIN_NAMES } from "../constants";
import { toast } from "@/shared/hooks/useToast";

export function useWallet() {
  const { address, isConnected, isConnecting } = useAccount();
  const chainId = useChainId();
  const { connect, connectors, isPending, error } = useConnect();
  const { disconnect } = useDisconnect();

  // Show toast on connection error
  useEffect(() => {
    if (error) {
      const errorMessage = getWalletErrorMessage(error);
      toast({
        title: "Wallet Connection Failed",
        description: errorMessage,
        variant: "destructive",
      });
    }
  }, [error]);

  const connectWallet = () => {
    connect({ connector: injected() });
  };

  const disconnectWallet = () => {
    disconnect();
  };

  const chainName = chainId ? CHAIN_NAMES[chainId] || `Chain ${chainId}` : null;

  return {
    address: address || null,
    isConnected,
    isConnecting: isConnecting || isPending,
    chainId,
    chainName,
    connectors,
    error,
    connect: connectWallet,
    disconnect: disconnectWallet,
  };
}

function getWalletErrorMessage(error: Error): string {
  const message = error.message.toLowerCase();

  if (message.includes("user rejected") || message.includes("user denied")) {
    return "Connection request was rejected. Please try again.";
  }

  if (message.includes("no provider") || message.includes("not installed")) {
    return "MetaMask is not installed. Please install MetaMask to continue.";
  }

  if (message.includes("already pending")) {
    return "A connection request is already pending. Please check MetaMask.";
  }

  if (message.includes("chain") || message.includes("network")) {
    return "Please switch to a supported network (Ethereum or Sepolia).";
  }

  return "Failed to connect wallet. Please try again.";
}
