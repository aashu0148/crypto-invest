export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface ExplainRequest {
  portfolioSlug: string;
}

export interface ChatRequest {
  message: string;
  portfolioSlug?: string;
}

export interface RiskAnalysisRequest {
  portfolioSlug: string;
}

export interface RiskAnalysis {
  portfolioName: string;
  score: number;
  analysis: string;
}

