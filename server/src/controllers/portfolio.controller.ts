import { Request, Response, NextFunction } from 'express';
import { portfolioService } from '../services/index.js';
import { createError } from '../middleware/index.js';

export const portfolioController = {
  async getAll(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const portfolios = await portfolioService.getAllPortfolios();
      res.json({
        success: true,
        data: portfolios,
      });
    } catch (error) {
      next(error);
    }
  },

  async getBySlug(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { slug } = req.params;
      const portfolio = await portfolioService.getPortfolioBySlug(slug);

      if (!portfolio) {
        throw createError('Portfolio not found', 404);
      }

      res.json({
        success: true,
        data: portfolio,
      });
    } catch (error) {
      next(error);
    }
  },

  async invest(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { slug } = req.params;
      const { walletAddress, amountUSD } = req.body;

      const result = await portfolioService.invest(walletAddress, slug, amountUSD);

      res.status(201).json({
        success: true,
        data: result,
        message: 'Investment simulated successfully',
      });
    } catch (error) {
      if (error instanceof Error) {
        if (error.message.includes('Minimum investment')) {
          return next(createError(error.message, 400));
        }
        if (error.message.includes('not found')) {
          return next(createError(error.message, 404));
        }
      }
      next(error);
    }
  },
};

