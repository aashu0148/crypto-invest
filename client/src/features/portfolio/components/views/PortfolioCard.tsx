"use client";

import Link from "next/link";
import { TrendingUp } from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/shared/components";
import { formatCurrency } from "@/shared/utils";
import { Portfolio } from "../../types";
import { AllocationBar, RiskBadge, CryptoIcon } from "../common";

interface PortfolioCardProps {
  portfolio: Portfolio;
}

export function PortfolioCard({ portfolio }: PortfolioCardProps) {
  // Calculate total portfolio value change (weighted average of 24h changes)
  const avgChange = portfolio.allocations.reduce((acc, alloc) => {
    const change = alloc.currentPrice?.price_change_percentage_24h || 0;
    return acc + (change * alloc.percentage) / 100;
  }, 0);

  return (
    <Link href={`/portfolios/${portfolio.slug}`}>
      <Card className="h-full cursor-pointer hover:border-primary transition-colors">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="text-lg">{portfolio.name}</CardTitle>
              <CardDescription className="mt-1">
                {portfolio.theme}
              </CardDescription>
            </div>
            <RiskBadge level={portfolio.riskLevel} />
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <p className="text-sm text-slate-600 line-clamp-2">
            {portfolio.description}
          </p>

          <div className="flex items-center gap-2">
            <div className="flex -space-x-2">
              {portfolio.allocations.slice(0, 4).map((alloc) => (
                <CryptoIcon
                  key={alloc.symbol}
                  src={alloc.currentPrice?.image}
                  symbol={alloc.symbol}
                  size="sm"
                  className="border-2 border-white"
                />
              ))}
            </div>
            <span className="text-xs text-slate-500">
              {portfolio.allocations.length} assets
            </span>
          </div>

          <AllocationBar allocations={portfolio.allocations} />

          <div className="flex items-center justify-between pt-2 border-t border-slate-100">
            <div>
              <p className="text-xs text-slate-500">Min. Investment</p>
              <p className="font-semibold text-slate-900">
                {formatCurrency(portfolio.minInvestment)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-500">24h Change</p>
              <p
                className={`font-semibold flex items-center gap-1 ${
                  avgChange >= 0 ? "text-emerald-600" : "text-red-600"
                }`}
              >
                <TrendingUp
                  className={`w-3 h-3 ${avgChange < 0 ? "rotate-180" : ""}`}
                />
                {avgChange >= 0 ? "+" : ""}
                {avgChange.toFixed(2)}%
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
