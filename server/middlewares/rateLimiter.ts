import rateLimit from "express-rate-limit";
import { config } from "../config";

/**
 * General API rate limiter
 * Limits requests per IP address
 */
export const apiLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.maxRequests,
  message: {
    ok: false,
    error: {
      message: "Too many requests from this IP, please try again later",
      code: "RATE_LIMIT_EXCEEDED",
    },
  },
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * Strict rate limiter for authentication endpoints
 * Helps prevent brute force attacks
 */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 requests per window
  message: {
    ok: false,
    error: {
      message: "Too many login attempts, please try again later",
      code: "AUTH_RATE_LIMIT_EXCEEDED",
    },
  },
  skipSuccessfulRequests: true,
});

/**
 * Video upload rate limiter
 * Prevents abuse of video storage resources
 */
export const videoUploadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // 10 uploads per hour
  message: {
    ok: false,
    error: {
      message: "Upload limit exceeded, please try again later",
      code: "UPLOAD_RATE_LIMIT_EXCEEDED",
    },
  },
});
