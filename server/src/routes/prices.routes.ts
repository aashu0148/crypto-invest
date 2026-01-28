import { Router } from "express";
import { pricesController } from "../controllers/index.js";
import { priceRateLimiter } from "../middleware/index.js";

const router = Router();

// Apply price rate limiter to all price routes
router.use(priceRateLimiter);

// GET /api/prices - Get all portfolio crypto prices
router.get("/", pricesController.getAll);

// GET /api/prices/:symbol - Get single crypto price
router.get("/:symbol", pricesController.getBySymbol);

export default router;
