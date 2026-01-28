import { Request, Response, NextFunction } from 'express';
import { openaiService, portfolioService, coingeckoService } from '../services/index.js';
import { createError } from '../middleware/index.js';

export const aiController = {
  async explainPortfolio(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { portfolioSlug } = req.body;

      const portfolio = await portfolioService.getPortfolioBySlug(portfolioSlug);
      if (!portfolio) {
        throw createError('Portfolio not found', 404);
      }

      const coinIds = portfolio.allocations.map((a) => a.coingeckoId);
      const prices = await coingeckoService.getPrices(coinIds);

      const explanation = await openaiService.explainPortfolio(portfolio as any, prices);

      res.json({
        success: true,
        data: {
          portfolioName: portfolio.name,
          explanation,
        },
      });
    } catch (error) {
      next(error);
    }
  },

  async chat(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { message, portfolioSlug } = req.body;

      let context: { portfolio?: any; prices?: any } = {};

      if (portfolioSlug) {
        const portfolio = await portfolioService.getPortfolioBySlug(portfolioSlug);
        if (portfolio) {
          const coinIds = portfolio.allocations.map((a) => a.coingeckoId);
          const prices = await coingeckoService.getPrices(coinIds);
          context = { portfolio, prices };
        }
      }

      const response = await openaiService.chat(message, context);

      res.json({
        success: true,
        data: {
          message: response,
        },
      });
    } catch (error) {
      next(error);
    }
  },

  async analyzeRisk(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { portfolioSlug } = req.body;

      const portfolio = await portfolioService.getPortfolioBySlug(portfolioSlug);
      if (!portfolio) {
        throw createError('Portfolio not found', 404);
      }

      const riskAnalysis = await openaiService.analyzeRisk(portfolio as any);

      res.json({
        success: true,
        data: {
          portfolioName: portfolio.name,
          ...riskAnalysis,
        },
      });
    } catch (error) {
      next(error);
    }
  },
};

