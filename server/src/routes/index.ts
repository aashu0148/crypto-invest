import { Router } from "express";
import portfolioRoutes from "./portfolio.routes.js";
import pricesRoutes from "./prices.routes.js";
import aiRoutes from "./ai.routes.js";
import userRoutes from "./user.routes.js";
import { apiRateLimiter } from "../middleware/index.js";

const router = Router();

// Apply general API rate limiter to all routes
router.use(apiRateLimiter);

router.use("/portfolios", portfolioRoutes);
router.use("/prices", pricesRoutes);
router.use("/ai", aiRoutes);
router.use("/user", userRoutes);

// Health check endpoint (rate limiter skips this)
router.get("/health", (_req, res) => {
  res.json({
    success: true,
    message: "API is running",
    timestamp: new Date().toISOString(),
  });
});

export default router;
