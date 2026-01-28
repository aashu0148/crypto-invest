import { apiClient } from '@/shared/utils';
import { ExplainRequest, ChatRequest, RiskAnalysis } from '../types';

interface ApiResponse<T> {
  success: boolean;
  data: T;
}

interface ExplainResponse {
  portfolioName: string;
  explanation: string;
}

interface ChatResponse {
  message: string;
}

export const aiService = {
  async explainPortfolio(data: ExplainRequest): Promise<ExplainResponse> {
    const response = await apiClient.post<ApiResponse<ExplainResponse>>('/ai/explain', data);
    return response.data.data;
  },

  async chat(data: ChatRequest): Promise<ChatResponse> {
    const response = await apiClient.post<ApiResponse<ChatResponse>>('/ai/chat', data);
    return response.data.data;
  },

  async analyzeRisk(portfolioSlug: string): Promise<RiskAnalysis> {
    const response = await apiClient.post<ApiResponse<RiskAnalysis>>('/ai/risk', {
      portfolioSlug,
    });
    return response.data.data;
  },
};

