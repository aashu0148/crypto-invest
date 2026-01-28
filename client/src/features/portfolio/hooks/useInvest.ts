"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { portfolioService } from "../services";
import { InvestmentRequest } from "../types";
import { toast } from "@/shared/hooks";

export function useInvest(portfolioSlug: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: InvestmentRequest) =>
      portfolioService.invest(portfolioSlug, data),
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ["portfolios"] });
      toast({
        title: "Investment Successful!",
        description: `You invested $${result.amountUSD} in ${result.portfolioName}`,
        variant: "success",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Investment Failed",
        description: error.message || "Something went wrong",
        variant: "destructive",
      });
    },
  });
}
