import { Router } from "express";
import { z } from "zod";
import { portfolioController } from "../controllers/index.js";
import { validateRequest, investmentRateLimiter } from "../middleware/index.js";

const router = Router();

const investSchema = z.object({
  walletAddress: z
    .string()
    .min(1, "Wallet address is required")
    .regex(/^0x[a-fA-F0-9]{40}$/, "Invalid Ethereum wallet address"),
  amountUSD: z
    .number()
    .min(50, "Minimum investment is $50")
    .max(1000000, "Maximum investment is $1,000,000"),
});

// GET /api/portfolios - Get all portfolios
router.get("/", portfolioController.getAll);

// GET /api/portfolios/:slug - Get single portfolio by slug
router.get("/:slug", portfolioController.getBySlug);

// POST /api/portfolios/:slug/invest - Invest in a portfolio (rate limited per wallet)
router.post(
  "/:slug/invest",
  investmentRateLimiter,
  validateRequest(investSchema),
  portfolioController.invest
);

export default router;
