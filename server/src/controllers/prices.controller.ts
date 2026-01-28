import { Request, Response, NextFunction } from 'express';
import { coingeckoService } from '../services/index.js';
import { createError } from '../middleware/index.js';

export const pricesController = {
  async getAll(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const prices = await coingeckoService.getAllPortfolioPrices();
      res.json({
        success: true,
        data: prices,
      });
    } catch (error) {
      next(error);
    }
  },

  async getBySymbol(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { symbol } = req.params;
      const price = await coingeckoService.getSinglePrice(symbol.toLowerCase());

      if (!price) {
        throw createError('Price not found for symbol', 404);
      }

      res.json({
        success: true,
        data: price,
      });
    } catch (error) {
      next(error);
    }
  },
};

