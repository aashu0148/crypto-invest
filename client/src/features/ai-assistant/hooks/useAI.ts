'use client';

import { useMutation } from '@tanstack/react-query';
import { aiService } from '../services';
import { ChatRequest } from '../types';

export function useExplainPortfolio() {
  return useMutation({
    mutationFn: (portfolioSlug: string) =>
      aiService.explainPortfolio({ portfolioSlug }),
  });
}

export function useChat() {
  return useMutation({
    mutationFn: (data: ChatRequest) => aiService.chat(data),
  });
}

export function useRiskAnalysis() {
  return useMutation({
    mutationFn: (portfolioSlug: string) => aiService.analyzeRisk(portfolioSlug),
  });
}

