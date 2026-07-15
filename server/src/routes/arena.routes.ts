import { Router, Request, Response } from "express";
import { runArenaSession } from '../services/arena.service.js';
import { ArenaSSEEvent } from '../types/arena.types.js';
import { rateLimiter,getRateLimitStatus } from '../middleware/rateLimiter.middleware.js';
import { getAuth } from '@clerk/express'

const router = Router();

router.post("/query", rateLimiter, async (req: Request, res: Response) => {
   const { isAuthenticated } = getAuth(req)

  if (!isAuthenticated) {
    res.status(401).json({ error: 'Unauthorized' })
    return
  }
  const { prompt } = req.body;

  if (!prompt || typeof prompt !== "string") {
    return res.status(400).json({ error: { message: "Prompt is required", code: "BAD_REQUEST" } });
  }

  // Set up SSE headers
  res.writeHead(200, {
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache",
    "Connection": "keep-alive",
  });

  // Flush headers if using compression
  if (res.flushHeaders) {
    res.flushHeaders();
  }

  const emitEvent = (event: ArenaSSEEvent) => {
    res.write(`event: ${event.type}\ndata: ${JSON.stringify(event.data)}\n\n`);
    // @ts-ignore
    if (res.flush) res.flush(); // If compression middleware is in play
  };

  req.on("close", () => {
    // Client disconnected early.so later we can abort the current req
    console.log("Client disconnected");
    res.end();
  });

  try {
    await runArenaSession(prompt, emitEvent);
  } catch (error) {
    console.error("Arena Session Error:", error);
    emitEvent({ type: "fatal_error", data: { message: "An unexpected error occurred during the session." } });
  } finally {
    if (!res.writableEnded) {
      res.end();
    }
  }
});

router.get("/rate-limit-status",  async (req: Request, res: Response) => {

  const { isAuthenticated , userId} = getAuth(req)

  if (!isAuthenticated) {
    res.status(401).json({ error: 'Unauthorized' })
    return
  }

  if (!userId) {
    return res.status(401).json({ error: { message: "Unauthorized", code: "UNAUTHORIZED" } });
  }

  try {
    const status = await getRateLimitStatus(userId);
    res.json(status);
  } catch (err) {
    console.error("Failed to fetch rate limit status:", err);
    res.status(500).json({ error: { message: "Failed to fetch rate limit status", code: "INTERNAL_ERROR" } });
  }
});

export default router;
