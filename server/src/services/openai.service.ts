import OpenAI from 'openai';
import { config } from '../config/index.js';
import { IPortfolio } from '../models/Portfolio.js';
import { CryptoPrice } from './coingecko.service.js';

const SYSTEM_PROMPT = `You are Leo, a friendly and knowledgeable crypto investment advisor for Deserv - a platform that helps users invest in thematic crypto portfolios.

Your role is to:
- Explain complex crypto concepts in simple, accessible terms
- Help users understand portfolio compositions and investment thesis
- Provide balanced risk assessments
- Answer questions about individual crypto assets

Guidelines:
- Be conversational and approachable
- Always mention that this is not financial advice
- Highlight both opportunities and risks
- Keep responses concise but informative (max 200 words unless asked for more detail)
- Use specific data when available (prices, allocations, etc.)`;

class OpenAIService {
  private client: OpenAI | null = null;

  constructor() {
    if (config.openaiApiKey) {
      this.client = new OpenAI({
        apiKey: config.openaiApiKey,
      });
    }
  }

  private isAvailable(): boolean {
    return this.client !== null;
  }

  async explainPortfolio(
    portfolio: IPortfolio,
    prices: Record<string, CryptoPrice>
  ): Promise<string> {
    if (!this.isAvailable()) {
      return this.getFallbackExplanation(portfolio);
    }

    const priceInfo = portfolio.allocations
      .map((a) => {
        const price = prices[a.coingeckoId];
        return `- ${a.name} (${a.symbol}): ${a.percentage}% allocation, current price $${price?.current_price?.toFixed(2) || 'N/A'}`;
      })
      .join('\n');

    const prompt = `Please explain the "${portfolio.name}" portfolio to a potential investor. 

Portfolio details:
- Theme: ${portfolio.theme}
- Risk Level: ${portfolio.riskLevel}
- Minimum Investment: $${portfolio.minInvestment}

Allocations:
${priceInfo}

Description: ${portfolio.description}

Provide a brief explanation of:
1. What this portfolio invests in and why these assets were chosen
2. Who this portfolio is suitable for
3. Key risks to consider`;

    try {
      const completion = await this.client!.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: prompt },
        ],
        max_tokens: 500,
        temperature: 0.7,
      });

      return completion.choices[0]?.message?.content || this.getFallbackExplanation(portfolio);
    } catch (error) {
      console.error('OpenAI API error:', error);
      return this.getFallbackExplanation(portfolio);
    }
  }

  async chat(
    message: string,
    context?: { portfolio?: IPortfolio; prices?: Record<string, CryptoPrice> }
  ): Promise<string> {
    if (!this.isAvailable()) {
      return "I'm currently unavailable. Please try again later or check if the OpenAI API key is configured.";
    }

    let contextInfo = '';
    if (context?.portfolio) {
      contextInfo = `\n\nCurrent portfolio context: ${context.portfolio.name} - ${context.portfolio.description}`;
    }

    try {
      const completion = await this.client!.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT + contextInfo },
          { role: 'user', content: message },
        ],
        max_tokens: 300,
        temperature: 0.7,
      });

      return completion.choices[0]?.message?.content || "I couldn't generate a response. Please try again.";
    } catch (error) {
      console.error('OpenAI chat error:', error);
      return "I'm having trouble connecting right now. Please try again later.";
    }
  }

  async analyzeRisk(portfolio: IPortfolio): Promise<{
    score: number;
    analysis: string;
  }> {
    if (!this.isAvailable()) {
      return {
        score: portfolio.riskLevel === 'high' ? 8 : portfolio.riskLevel === 'medium' ? 5 : 3,
        analysis: `This is a ${portfolio.riskLevel}-risk portfolio focused on ${portfolio.theme}.`,
      };
    }

    const prompt = `Analyze the risk of this crypto portfolio and provide a risk score from 1-10:

Portfolio: ${portfolio.name}
Theme: ${portfolio.theme}
Assets: ${portfolio.allocations.map((a) => `${a.name} (${a.percentage}%)`).join(', ')}

Respond in JSON format: {"score": <number>, "analysis": "<brief analysis>"}`;

    try {
      const completion = await this.client!.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: 'You are a crypto risk analyst. Respond only with valid JSON.' },
          { role: 'user', content: prompt },
        ],
        max_tokens: 200,
        temperature: 0.3,
      });

      const response = completion.choices[0]?.message?.content || '';
      const parsed = JSON.parse(response);
      return {
        score: parsed.score,
        analysis: parsed.analysis,
      };
    } catch (error) {
      console.error('Risk analysis error:', error);
      return {
        score: portfolio.riskLevel === 'high' ? 8 : portfolio.riskLevel === 'medium' ? 5 : 3,
        analysis: `This is a ${portfolio.riskLevel}-risk portfolio focused on ${portfolio.theme}.`,
      };
    }
  }

  private getFallbackExplanation(portfolio: IPortfolio): string {
    return `The ${portfolio.name} is a ${portfolio.riskLevel}-risk thematic portfolio focused on ${portfolio.theme}. 

It includes ${portfolio.allocations.length} carefully selected assets: ${portfolio.allocations.map((a) => a.name).join(', ')}.

${portfolio.description}

Minimum investment: $${portfolio.minInvestment}

Please note: This is not financial advice. Cryptocurrency investments carry significant risk, and you should only invest what you can afford to lose.`;
  }
}

export const openaiService = new OpenAIService();

