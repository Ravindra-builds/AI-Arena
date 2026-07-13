import { Router, Request, Response } from "express";
import { runArenaSession } from '../services/arena.service.js';
import { ArenaSSEEvent } from '../types/arena.types.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { rateLimiter } from '../middleware/rateLimiter.middleware.js';

const router = Router();

router.post("/query", requireAuth, rateLimiter, async (req: Request, res: Response) => {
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
    // Client disconnected early. In a more complex setup we might try to abort the LLM streams.
    // For now, the requests will just finish in the background.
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

export default router;
