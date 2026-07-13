import { Request, Response, NextFunction } from "express";

// Simple in-memory rate limiter
const store = new Map<string, { count: number; resetTime: number }>();

const LIMIT = 10;
const WINDOW_MS = 10 * 60 * 1000; // 10 minutes

export const rateLimiter = (req: Request, res: Response, next: NextFunction) => {
  // @ts-ignore - Clerk attaches auth to req
  const userId = req.auth?.userId;
  
  if (!userId) {
    return next(); // Fallback if no auth, though requireAuth should catch it
  }

  const now = Date.now();
  const record = store.get(userId);

  if (!record || record.resetTime < now) {
    store.set(userId, { count: 1, resetTime: now + WINDOW_MS });
    return next();
  }

  if (record.count >= LIMIT) {
    return res.status(429).json({
      error: {
        message: "Too many requests, please try again later.",
        code: "RATE_LIMIT_EXCEEDED"
      }
    });
  }

  record.count += 1;
  store.set(userId, record);
  next();
};
