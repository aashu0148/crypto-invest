import rateLimit from "express-rate-limit";
import { Request } from "express";

// Helper to extract user identifier (wallet address from body/query or IP as fallback)
const getUserIdentifier = (req: Request): string => {
  // Try to get wallet address from request body or query
  const walletAddress =
    req.body?.walletAddress ||
    req.query?.walletAddress ||
    req.params?.walletAddress;

  if (walletAddress && typeof walletAddress === "string") {
    return walletAddress.toLowerCase();
  }

  // Fallback to IP address
  return req.ip || req.socket.remoteAddress || "unknown";
};

// General API rate limiter - 200 requests per 15 minutes per user
export const apiRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200,
  keyGenerator: (req) => {
    // Rate limit by IP for general API calls
    return req.ip || req.socket.remoteAddress || "unknown";
  },
  message: {
    success: false,
    error: "Too many requests from this IP, please try again later.",
  },
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => {
    // Skip rate limiting for health checks
    return req.path === "/health";
  },
});

// AI endpoint rate limiter - 50 requests per 15 minutes per user
export const aiRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 50,
  keyGenerator: getUserIdentifier,
  message: {
    success: false,
    error: "Too many AI requests, please try again later.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Investment rate limiter - 30 investments per hour per wallet
export const investmentRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 30,
  keyGenerator: (req) => {
    // Rate limit specifically by wallet address for investments
    const walletAddress = req.body?.walletAddress;
    if (walletAddress && typeof walletAddress === "string") {
      return `invest:${walletAddress.toLowerCase()}`;
    }
    // If no wallet address, use IP (shouldn't happen for valid investment requests)
    return `invest:${req.ip || "unknown"}`;
  },
  message: {
    success: false,
    error:
      "Too many investment requests from this wallet, please try again later.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Price fetching rate limiter - 100 requests per 5 minutes per IP
// (prices are cached anyway, so this is generous)
export const priceRateLimiter = rateLimit({
  windowMs: 5 * 60 * 1000, // 5 minutes
  max: 100,
  keyGenerator: (req) => {
    return req.ip || req.socket.remoteAddress || "unknown";
  },
  message: {
    success: false,
    error: "Too many price requests, please try again later.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});
