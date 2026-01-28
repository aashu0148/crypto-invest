import { Request, Response, NextFunction } from 'express';
import { portfolioService } from '../services/index.js';
import { createError } from '../middleware/index.js';

export const userController = {
  async getInvestments(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { walletAddress } = req.params;

      if (!walletAddress) {
        throw createError('Wallet address is required', 400);
      }

      const user = await portfolioService.getUserInvestments(walletAddress);

      if (!user) {
        res.json({
          success: true,
          data: {
            walletAddress,
            investments: [],
          },
        });
        return;
      }

      res.json({
        success: true,
        data: user,
      });
    } catch (error) {
      next(error);
    }
  },
};

