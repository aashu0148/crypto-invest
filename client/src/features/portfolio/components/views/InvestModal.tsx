"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { DollarSign, AlertCircle, CheckCircle, PieChart } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  Button,
  Input,
} from "@/shared/components";
import { formatCurrency, formatCryptoAmount } from "@/shared/utils";
import { Portfolio, InvestmentResult } from "../../types";
import { useInvest } from "../../hooks";
import { useWallet } from "@/features/wallet/hooks";
import { WalletConnectModal } from "@/features/wallet/components";
import { MIN_INVESTMENT } from "../../constants";
import { AllocationBar, CryptoIcon } from "../common";

interface InvestModalProps {
  portfolio: Portfolio;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function InvestModal({
  portfolio,
  open,
  onOpenChange,
}: InvestModalProps) {
  const router = useRouter();
  const [amount, setAmount] = useState<string>("100");
  const [showWalletModal, setShowWalletModal] = useState(false);
  const [result, setResult] = useState<InvestmentResult | null>(null);

  const { address, isConnected } = useWallet();
  const { mutate: invest, isPending } = useInvest(portfolio.slug);

  const amountNum = parseFloat(amount) || 0;
  const isValidAmount = amountNum >= MIN_INVESTMENT;

  const handleInvest = () => {
    if (!isConnected || !address) {
      setShowWalletModal(true);
      return;
    }

    invest(
      { walletAddress: address, amountUSD: amountNum },
      {
        onSuccess: (data) => {
          setResult(data);
        },
      }
    );
  };

  const handleClose = () => {
    setResult(null);
    setAmount("100");
    onOpenChange(false);
  };

  // Calculate allocation amounts
  const allocations = portfolio.allocations.map((alloc) => {
    const allocAmount = (amountNum * alloc.percentage) / 100;
    const price = alloc.currentPrice?.current_price || 0;
    const coinAmount = price > 0 ? allocAmount / price : 0;
    return {
      ...alloc,
      allocAmount,
      coinAmount,
    };
  });

  if (result) {
    return (
      <Dialog open={open} onOpenChange={handleClose}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <div className="flex items-center gap-3 text-emerald-600">
              <CheckCircle className="w-8 h-8" />
              <DialogTitle>Investment Successful!</DialogTitle>
            </div>
          </DialogHeader>

          <div className="py-4 space-y-4">
            <div className="text-center p-4 bg-emerald-50 rounded-xl">
              <p className="text-sm text-slate-600">You invested</p>
              <p className="text-3xl font-bold text-emerald-600">
                {formatCurrency(result.amountUSD)}
              </p>
              <p className="text-sm text-slate-600">
                in {result.portfolioName}
              </p>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-medium text-slate-700">
                Your Allocation:
              </p>
              {result.allocations.map((alloc) => (
                <div
                  key={alloc.symbol}
                  className="flex items-center justify-between p-2 bg-slate-50 rounded-lg"
                >
                  <span className="text-sm font-medium">{alloc.symbol}</span>
                  <span className="text-sm text-slate-600">
                    {formatCryptoAmount(alloc.coinAmount)} (
                    {formatCurrency(alloc.amountUSD)})
                  </span>
                </div>
              ))}
            </div>

            <div className="text-center">
              <p className="text-xs text-slate-500">
                Transaction ID: {result.transactionId}
              </p>
            </div>
          </div>

          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button variant="outline" onClick={handleClose} className="flex-1">
              Done
            </Button>
            <Button
              onClick={() => {
                handleClose();
                router.push("/holdings");
              }}
              className="flex-1"
            >
              <PieChart className="w-4 h-4 mr-2" />
              View Holdings
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Invest in {portfolio.name}</DialogTitle>
            <DialogDescription>
              Enter the amount you want to invest. Minimum investment is{" "}
              {formatCurrency(MIN_INVESTMENT)}.
            </DialogDescription>
          </DialogHeader>

          <div className="py-4 space-y-6">
            {/* Amount Input */}
            <div>
              <label className="text-sm font-medium text-slate-700 mb-2 block">
                Investment Amount (USD)
              </label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <Input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="pl-10 text-lg"
                  placeholder="100"
                  min={MIN_INVESTMENT}
                />
              </div>
              {!isValidAmount && amount !== "" && (
                <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  Minimum investment is {formatCurrency(MIN_INVESTMENT)}
                </p>
              )}
            </div>

            {/* Quick Amount Buttons */}
            <div className="flex gap-2">
              {[50, 100, 250, 500].map((preset) => (
                <Button
                  key={preset}
                  variant={amountNum === preset ? "default" : "outline"}
                  size="sm"
                  onClick={() => setAmount(preset.toString())}
                  className="flex-1"
                >
                  ${preset}
                </Button>
              ))}
            </div>

            {/* Allocation Preview */}
            {isValidAmount && (
              <div className="space-y-3 p-4 bg-slate-50 rounded-xl">
                <p className="text-sm font-medium text-slate-700">
                  You will receive:
                </p>
                <AllocationBar allocations={portfolio.allocations} />
                <div className="space-y-2 mt-4">
                  {allocations.map((alloc) => (
                    <div
                      key={alloc.symbol}
                      className="flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2">
                        <CryptoIcon
                          src={alloc.currentPrice?.image}
                          symbol={alloc.symbol}
                          size="sm"
                        />
                        <span className="text-sm font-medium">
                          {alloc.symbol}
                        </span>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium">
                          {formatCryptoAmount(alloc.coinAmount)}
                        </p>
                        <p className="text-xs text-slate-500">
                          {formatCurrency(alloc.allocAmount)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Wallet Status */}
            {!isConnected && (
              <div className="flex items-center gap-2 p-3 bg-amber-50 text-amber-800 rounded-lg text-sm">
                <AlertCircle className="w-4 h-4" />
                Connect your wallet to complete the investment
              </div>
            )}
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleInvest}
              disabled={!isValidAmount || isPending}
              loading={isPending}
            >
              {isConnected
                ? `Invest ${formatCurrency(amountNum)}`
                : "Connect Wallet"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <WalletConnectModal
        open={showWalletModal}
        onOpenChange={setShowWalletModal}
        onConnect={() => setShowWalletModal(false)}
      />
    </>
  );
}
