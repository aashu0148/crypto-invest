export interface CryptoPrice {
  id: string;
  symbol: string;
  name: string;
  current_price: number;
  price_change_24h: number;
  price_change_percentage_24h: number;
  market_cap: number;
  image: string;
}

export interface Allocation {
  symbol: string;
  name: string;
  percentage: number;
  coingeckoId: string;
  currentPrice?: CryptoPrice;
}

export interface Portfolio {
  _id: string;
  name: string;
  slug: string;
  description: string;
  theme: string;
  riskLevel: "low" | "medium" | "high";
  minInvestment: number;
  allocations: Allocation[];
  createdAt: string;
  updatedAt: string;
}

export interface InvestmentAllocation {
  symbol: string;
  name: string;
  percentage: number;
  amountUSD: number;
  coinAmount: number;
  priceAtPurchase: number;
}

export interface InvestmentResult {
  portfolioId: string;
  portfolioName: string;
  amountUSD: number;
  allocations: InvestmentAllocation[];
  transactionId: string;
  timestamp: string;
}

export interface InvestmentRequest {
  walletAddress: string;
  amountUSD: number;
}

// User Holdings Types
export interface UserInvestmentAllocation {
  symbol: string;
  amount: number;
  priceAtPurchase: number;
}

export interface UserInvestment {
  _id: string;
  portfolioId: string | Portfolio;
  portfolioSlug: string;
  amountUSD: number;
  allocations: UserInvestmentAllocation[];
  createdAt: string;
}

export interface UserHoldings {
  walletAddress: string;
  investments: UserInvestment[];
}
