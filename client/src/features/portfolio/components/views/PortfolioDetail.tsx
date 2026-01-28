"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, TrendingUp, TrendingDown, Sparkles } from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Skeleton,
} from "@/shared/components";
import { formatCurrency, formatPercent } from "@/shared/utils";
import { usePortfolio } from "../../hooks";
import { AllocationBar, RiskBadge, AssetList, AssetRowData } from "../common";
import { InvestModal } from "./InvestModal";
import { LeoChat } from "@/features/ai-assistant/components";

interface PortfolioDetailProps {
  slug: string;
}

export function PortfolioDetail({ slug }: PortfolioDetailProps) {
  const { data: portfolio, isLoading, error } = usePortfolio(slug);
  const [showInvestModal, setShowInvestModal] = useState(false);
  const [showLeoChat, setShowLeoChat] = useState(false);

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">
          Failed to load portfolio. Please try again.
        </p>
        <Link href="/portfolios">
          <Button variant="outline" className="mt-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Funds
          </Button>
        </Link>
      </div>
    );
  }

  if (isLoading || !portfolio) {
    return <PortfolioDetailSkeleton />;
  }

  const avgChange = portfolio.allocations.reduce((acc, alloc) => {
    const change = alloc.currentPrice?.price_change_percentage_24h || 0;
    return acc + (change * alloc.percentage) / 100;
  }, 0);

  // Transform allocations to AssetRowData format
  const assetData: AssetRowData[] = portfolio.allocations.map((alloc) => ({
    symbol: alloc.symbol,
    name: alloc.name,
    image: alloc.currentPrice?.image,
    currentPrice: alloc.currentPrice?.current_price,
    priceChange24h: alloc.currentPrice?.price_change_percentage_24h,
    allocationPercent: alloc.percentage,
  }));

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/portfolios">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-slate-900">
            {portfolio.name}
          </h1>
          <p className="text-slate-500">{portfolio.theme}</p>
        </div>
        <RiskBadge level={portfolio.riskLevel} />
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-slate-500">Min. Investment</p>
            <p className="text-2xl font-bold text-slate-900">
              {formatCurrency(portfolio.minInvestment)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-slate-500">24h Performance</p>
            <p
              className={`text-2xl font-bold flex items-center gap-2 ${
                avgChange >= 0 ? "text-emerald-600" : "text-red-600"
              }`}
            >
              {avgChange >= 0 ? (
                <TrendingUp className="w-5 h-5" />
              ) : (
                <TrendingDown className="w-5 h-5" />
              )}
              {formatPercent(avgChange)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-slate-500">Assets</p>
            <p className="text-2xl font-bold text-slate-900">
              {portfolio.allocations.length}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Description & Allocation */}
      <Card>
        <CardHeader>
          <CardTitle>About this Fund</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <p className="text-slate-600">{portfolio.description}</p>
          <AllocationBar allocations={portfolio.allocations} />
        </CardContent>
      </Card>

      {/* Asset List */}
      <div>
        <h2 className="text-lg font-semibold text-slate-900 mb-3">
          Fund Assets
        </h2>
        <AssetList assets={assetData} variant="fund" />
      </div>

      {/* Action Buttons */}
      <div className="flex gap-4 justify-end w-full">
        <Button
          variant="outline"
          onClick={() => setShowLeoChat(true)}
          className="flex-1 max-w-40"
        >
          <Sparkles className="w-4 h-4 mr-2" />
          Ask Leo AI
        </Button>
        <Button
          onClick={() => setShowInvestModal(true)}
          className="flex-1 max-w-40"
        >
          Invest Now
        </Button>
      </div>

      {/* Modals */}
      <InvestModal
        portfolio={portfolio}
        open={showInvestModal}
        onOpenChange={setShowInvestModal}
      />
      <LeoChat
        portfolioSlug={portfolio.slug}
        portfolioName={portfolio.name}
        open={showLeoChat}
        onOpenChange={setShowLeoChat}
      />
    </div>
  );
}

function PortfolioDetailSkeleton() {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Skeleton className="w-10 h-10 rounded-lg" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-32" />
        </div>
        <Skeleton className="h-6 w-24 rounded-full" />
      </div>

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
          <Skeleton className="h-6 w-48" />
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-3 w-full rounded-full" />
        </CardContent>
      </Card>
    </div>
  );
}
