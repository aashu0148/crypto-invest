"use client";

import Link from "next/link";
import { TrendingUp, TrendingDown, ArrowRight, Wallet } from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Skeleton,
} from "@/shared/components";
import { formatCurrency } from "@/shared/utils";
import { useUserHoldings, usePortfolios } from "../../hooks";
import { useWallet } from "@/features/wallet/hooks";
import { AssetList, AssetRowData } from "../common";
import { Portfolio } from "../../types";

export function UserHoldings() {
  const { address, isConnected } = useWallet();
  const {
    data: holdings,
    isLoading: holdingsLoading,
    error,
  } = useUserHoldings(address);
  const { data: portfolios, isLoading: portfoliosLoading } = usePortfolios();

  const isLoading = holdingsLoading || portfoliosLoading;

  if (!isConnected) {
    return (
      <div className="text-center py-16">
        <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Wallet className="w-8 h-8 text-slate-400" />
        </div>
        <h2 className="text-xl font-semibold text-slate-900 mb-2">
          Connect Your Wallet
        </h2>
        <p className="text-slate-600 mb-6 max-w-md mx-auto">
          Connect your wallet to view your holdings and track your investments.
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">
          Failed to load holdings. Please try again.
        </p>
      </div>
    );
  }

  if (isLoading) {
    return <UserHoldingsSkeleton />;
  }

  if (!holdings || holdings.investments.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <TrendingUp className="w-8 h-8 text-emerald-600" />
        </div>
        <h2 className="text-xl font-semibold text-slate-900 mb-2">
          No Holdings Yet
        </h2>
        <p className="text-slate-600 mb-6 max-w-md mx-auto">
          You haven't invested in any thematic funds yet. Start investing to
          build your portfolio.
        </p>
        <Link href="/#funds">
          <Button>
            Explore Funds
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </Link>
      </div>
    );
  }

  // Build portfolio lookup map
  const portfolioMap: Record<string, Portfolio> = {};
  portfolios?.forEach((p) => {
    portfolioMap[p.slug] = p;
  });

  // Aggregate holdings by symbol across all investments
  const aggregatedHoldings: Record<
    string,
    {
      symbol: string;
      totalAmount: number;
      totalCostBasis: number;
      currentPrice: number;
      image?: string;
      name: string;
    }
  > = {};

  holdings.investments.forEach((investment) => {
    const portfolio = portfolioMap[investment.portfolioSlug];

    investment.allocations.forEach((alloc) => {
      const portfolioAlloc = portfolio?.allocations.find(
        (a) => a.symbol === alloc.symbol
      );
      const currentPrice =
        portfolioAlloc?.currentPrice?.current_price || alloc.priceAtPurchase;

      if (!aggregatedHoldings[alloc.symbol]) {
        aggregatedHoldings[alloc.symbol] = {
          symbol: alloc.symbol,
          totalAmount: 0,
          totalCostBasis: 0,
          currentPrice,
          image: portfolioAlloc?.currentPrice?.image,
          name: portfolioAlloc?.name || alloc.symbol,
        };
      }

      aggregatedHoldings[alloc.symbol].totalAmount += alloc.amount;
      aggregatedHoldings[alloc.symbol].totalCostBasis +=
        alloc.amount * alloc.priceAtPurchase;
      // Update current price to latest
      if (currentPrice > 0) {
        aggregatedHoldings[alloc.symbol].currentPrice = currentPrice;
      }
    });
  });

  const holdingsList = Object.values(aggregatedHoldings);

  // Transform to AssetRowData format
  const assetData: AssetRowData[] = holdingsList.map((holding) => ({
    symbol: holding.symbol,
    name: holding.name,
    image: holding.image,
    currentPrice: holding.currentPrice,
    amount: holding.totalAmount,
    costBasis: holding.totalCostBasis,
  }));

  // Calculate totals
  const totalCostBasis = holdingsList.reduce(
    (sum, h) => sum + h.totalCostBasis,
    0
  );
  const totalCurrentValue = holdingsList.reduce(
    (sum, h) => sum + h.totalAmount * h.currentPrice,
    0
  );
  const totalPnL = totalCurrentValue - totalCostBasis;
  const totalPnLPercent =
    totalCostBasis > 0 ? (totalPnL / totalCostBasis) * 100 : 0;

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-slate-500">Total Value</p>
            <p className="text-2xl font-bold text-slate-900">
              {formatCurrency(totalCurrentValue)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-slate-500">Total Invested</p>
            <p className="text-2xl font-bold text-slate-900">
              {formatCurrency(totalCostBasis)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-slate-500">Total P&L</p>
            <p
              className={`text-2xl font-bold flex items-center gap-2 ${
                totalPnL >= 0 ? "text-emerald-600" : "text-red-600"
              }`}
            >
              {totalPnL >= 0 ? (
                <TrendingUp className="w-5 h-5" />
              ) : (
                <TrendingDown className="w-5 h-5" />
              )}
              {totalPnL >= 0 ? "+" : ""}
              {formatCurrency(totalPnL)} ({totalPnLPercent >= 0 ? "+" : ""}
              {totalPnLPercent.toFixed(2)}%)
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Holdings List */}
      <div>
        <h2 className="text-lg font-semibold text-slate-900 mb-3">
          Your Holdings
        </h2>
        <AssetList assets={assetData} variant="holdings" />
      </div>

      {/* Investment History */}
      <Card>
        <CardHeader>
          <CardTitle>Investment History</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {holdings.investments.map((investment) => {
              const portfolio = portfolioMap[investment.portfolioSlug];
              const date = new Date(investment.createdAt);

              return (
                <Link
                  key={investment._id}
                  href={`/portfolios/${investment.portfolioSlug}`}
                  className="flex items-center justify-between p-4 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors"
                >
                  <div>
                    <p className="font-semibold text-slate-900">
                      {portfolio?.name || investment.portfolioSlug}
                    </p>
                    <p className="text-sm text-slate-500">
                      {date.toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </p>
                  </div>
                  <div className="text-right flex items-center gap-3">
                    <div>
                      <p className="font-semibold text-emerald-600">
                        {formatCurrency(investment.amountUSD)}
                      </p>
                      <p className="text-sm text-slate-500">
                        {investment.allocations.length} assets
                      </p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-400" />
                  </div>
                </Link>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function UserHoldingsSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => (
          <Card key={i}>
            <CardContent className="pt-6 space-y-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-8 w-32" />
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-32" />
        </CardHeader>
        <CardContent className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-20 w-full rounded-xl" />
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
