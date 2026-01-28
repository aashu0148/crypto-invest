import { Router } from "express";
import { z } from "zod";
import { aiController } from "../controllers/index.js";
import { validateRequest, aiRateLimiter } from "../middleware/index.js";

const router = Router();

// Apply AI rate limiter to all AI routes
router.use(aiRateLimiter);

const explainSchema = z.object({
  portfolioSlug: z.string().min(1, "Portfolio slug is required"),
});

const chatSchema = z.object({
  message: z
    .string()
    .min(1, "Message is required")
    .max(500, "Message too long"),
  portfolioSlug: z.string().optional(),
});

const riskSchema = z.object({
  portfolioSlug: z.string().min(1, "Portfolio slug is required"),
});

// POST /api/ai/explain - Get AI explanation of portfolio
router.post(
  "/explain",
  validateRequest(explainSchema),
  aiController.explainPortfolio
);

// POST /api/ai/chat - Chat with Leo AI
router.post("/chat", validateRequest(chatSchema), aiController.chat);

// POST /api/ai/risk - Get AI risk analysis
router.post("/risk", validateRequest(riskSchema), aiController.analyzeRisk);

export default router;
