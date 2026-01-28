import { apiClient } from "@/shared/utils";
import {
  Portfolio,
  InvestmentResult,
  InvestmentRequest,
  CryptoPrice,
  UserHoldings,
} from "../types";

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export const portfolioService = {
  async getAllPortfolios(): Promise<Portfolio[]> {
    const response = await apiClient.get<ApiResponse<Portfolio[]>>(
      "/portfolios"
    );
    return response.data.data;
  },

  async getPortfolioBySlug(slug: string): Promise<Portfolio> {
    const response = await apiClient.get<ApiResponse<Portfolio>>(
      `/portfolios/${slug}`
    );
    return response.data.data;
  },

  async invest(
    slug: string,
    data: InvestmentRequest
  ): Promise<InvestmentResult> {
    const response = await apiClient.post<ApiResponse<InvestmentResult>>(
      `/portfolios/${slug}/invest`,
      data
    );
    return response.data.data;
  },

  async getPrices(): Promise<Record<string, CryptoPrice>> {
    const response = await apiClient.get<
      ApiResponse<Record<string, CryptoPrice>>
    >("/prices");
    return response.data.data;
  },

  async getUserHoldings(walletAddress: string): Promise<UserHoldings> {
    const response = await apiClient.get<ApiResponse<UserHoldings>>(
      `/user/${walletAddress}/investments`
    );
    return response.data.data;
  },
};
