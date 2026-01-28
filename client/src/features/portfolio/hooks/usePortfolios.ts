"use client";

import { useQuery } from "@tanstack/react-query";
import { portfolioService } from "../services";

export function usePortfolios() {
  return useQuery({
    queryKey: ["portfolios"],
    queryFn: portfolioService.getAllPortfolios,
    staleTime: 60 * 1000, // 1 minute
  });
}

export function usePortfolio(slug: string) {
  return useQuery({
    queryKey: ["portfolio", slug],
    queryFn: () => portfolioService.getPortfolioBySlug(slug),
    enabled: !!slug,
    staleTime: 60 * 1000,
  });
}

export function useUserHoldings(walletAddress: string | null) {
  return useQuery({
    queryKey: ["holdings", walletAddress],
    queryFn: () => portfolioService.getUserHoldings(walletAddress!),
    enabled: !!walletAddress,
    staleTime: 30 * 1000, // 30 seconds
  });
}
