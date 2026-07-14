import { Request, Response, NextFunction } from "express";
import { Redis } from "@upstash/redis";

if (!process.env.UPSTASH_REDIS_REST_URL || !process.env.UPSTASH_REDIS_REST_TOKEN) {
  throw new Error("Missing UPSTASH_REDIS_REST_URL or UPSTASH_REDIS_REST_TOKEN");
}

export const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN,
});

export const DAILY_LIMIT = 10;

export interface RateLimitStatus {
  total: number;
  remaining: number;
  resetAt: string; 
}

function getISTDateKeyPart(): string {
  // IST = UTC + 5:30
  const now = new Date();
  const ist = new Date(now.getTime() + 5.5 * 60 * 60 * 1000);

  return ist.toISOString().slice(0, 10); // YYYY-MM-DD in IST
}

function buildRateLimitKey(userId: string): string {
  return `ratelimit:Arena:${userId}:${getISTDateKeyPart()}`;
}

function secondsUntilNextISTMidnight(): number {
  const now = new Date();

  // UTC time to IST
  const istNow = new Date(now.getTime() + 5.5 * 60 * 60 * 1000);

  // Next IST midnight
  const nextISTMidnight = new Date(
    Date.UTC(
      istNow.getUTCFullYear(),
      istNow.getUTCMonth(),
      istNow.getUTCDate() + 1,
      0,
      0,
      0
    )
  );

  // Convert back to UTC
  nextISTMidnight.setTime(nextISTMidnight.getTime() - 5.5 * 60 * 60 * 1000);

  return Math.ceil((nextISTMidnight.getTime() - now.getTime()) / 1000);
}

export async function getRateLimitStatus(userId: string): Promise<RateLimitStatus> {
  const key = buildRateLimitKey(userId);
  const count = (await redis.get<number>(key)) ?? 0;

  const now = new Date();
  const istNow = new Date(now.getTime() + 5.5 * 60 * 60 * 1000);

  const nextISTMidnight = new Date(
    Date.UTC(
      istNow.getUTCFullYear(),
      istNow.getUTCMonth(),
      istNow.getUTCDate() + 1,
      0,
      0,
      0
    )
  );

  nextISTMidnight.setTime(nextISTMidnight.getTime() - 5.5 * 60 * 60 * 1000);

  return {
    total: DAILY_LIMIT,
    remaining: Math.max(DAILY_LIMIT - count, 0),
    resetAt: nextISTMidnight.toISOString(),
  };
}

export const rateLimiter = async (req: Request, res: Response, next: NextFunction) => {
  // @ts-ignore - Clerk attaches auth to req
  const userId = req.auth?.userId;

  if (!userId) {
    return next(); 
  }

  const key = buildRateLimitKey(userId);
  console.log("key for redis:",key);

  try {
    const count = await redis.incr(key);

    console.log("count is:",count);

    if (count === 1) {
      await redis.expire(key, secondsUntilNextISTMidnight());
    }

    if (count > DAILY_LIMIT) {
      const status = await getRateLimitStatus(userId);
      return res.status(429).json({
        error: {
          message: "Daily message limit reached, please try again tomorrow.",
          code: "RATE_LIMIT_EXCEEDED",
        },
        rateLimit: status,
      });
    }

    res.setHeader("X-RateLimit-Limit", DAILY_LIMIT.toString());
    res.setHeader("X-RateLimit-Remaining", Math.max(DAILY_LIMIT - count, 0).toString());

    next();
  } catch (err) {
  console.error("Rate limiter Redis error:", err);

  return res.status(503).json({
    error: {
      message: "Service is temporarily unavailable. Please try again in a few moments.",
      code: "CACHE_ERROR",
    },
  });
}
};