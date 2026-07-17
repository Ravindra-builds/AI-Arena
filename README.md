# AI Arena

AI Arena is a full-stack web application that runs a live, three-model comparison for any prompt. When a user submits a prompt, it's sent concurrently to two independent models — **OpenAI (Response A)** and **Gemini (Response B)** — which stream their answers side-by-side in real time. Once both finish, a third model — **OpenAI acting as an impartial Judge** — evaluates both responses (without knowing which provider produced which) and streams back a verdict, its reasoning, and a synthesized best answer.

Both Model A and Model B are constrained by a strict system prompt to answer concisely (under ~100 words) and to refuse jailbreak/prompt-injection attempts with a short roast instead of complying — this keeps token cost predictable and prevents the arena from being used to generate arbitrary long-form content. The Judge is prompt-guarded to evaluate rather than re-solve the original prompt, and to never leak the models' internal system instructions in its reasoning.

This project demonstrates concurrent AI streaming over a single SSE connection, request cancellation on client disconnect, daily per-user rate limiting via Redis, and a dark glassmorphic UI with live markdown rendering.

## Tech Stack

- **Frontend**: Vite + React (TypeScript)
- **Backend**: Node.js + Express (TypeScript)
- **Authentication**: Clerk
- **AI Models**:
  - Response A: OpenAI SDK
  - Response B: Gemini SDK (`@google/genai`)
  - Judge: OpenAI SDK
- **Realtime**: Server-Sent Events (single connection, multiple tagged event types)
- **Rate limiting**: Upstash Redis (`@upstash/redis`), 10 requests/day per Clerk user ID

- **Styling**: Tailwind CSS v4 (dark theme, glassmorphism), Hanken Grotesk + JetBrains Mono
- **Markdown rendering**: `react-markdown`, `remark-gfm`, `remark-math`, `rehype-katex`, `react-syntax-highlighter`

## How the streaming flow works

1. Frontend opens an SSE connection to `GET /api/arena/query` with the prompt.
2. Backend fires Response A (OpenAI) and Response B (Gemini) concurrently and streams each as `modelA_chunk` / `modelB_chunk` events as tokens arrive.
3. Once both finish, backend calls the Judge with the original prompt and both full responses (provider identity stripped) and streams its output as `judge_chunk` events in a fixed plain-text format (`VERDICT: / REASONING: / FINAL_ANSWER:`), which is parsed server-side once the stream closes and sent as a final `judge_done` event.
4. If the client disconnects mid-request, an `AbortController` cancels the in-flight LLM calls so tokens aren't generated (and billed) for a connection nobody is listening to anymore.
---

# 🏗 Architecture

                     User
                      │
                      ▼
              SSE Request (prompt)
                      │
                      ▼
              Express Server
                      │
              ┌───────┴───────┐
              ▼               ▼
         Clerk Auth      Rate Limiter
                              │
                              ▼
                       Upstash Redis
                      (10 req/day/user)
                              │
                              ▼
                       Arena Service
                              │
              ┌───────────────┴───────────────┐
              ▼                                ▼
          OpenAI (A)                       Gemini (B)
        streamed live                    streamed live
              │                                │
              └───────────────┬────────────────┘
                              ▼
                      Both responses done
                              │
                              ▼
                       Judge (OpenAI)
                    blind A/B evaluation
                              │
                              ▼
                 VERDICT / REASONING / ANSWER
                      (streamed, parsed)
                              │
                              ▼
                    Sent back to client
                     (live SSE events)

---

## Folder Structure

```
ai-arena/
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── PromptInput.tsx
│   │   │   ├── ResponsePanel.tsx
│   │   │   ├── JudgeVerdictPanel.tsx
│   │   │   └── MarkdownRenderer.tsx
│   │   ├── hooks/
│   │   │   └── useArenaStream.ts       # opens SSE connection, accumulates per-panel state
│   │   ├── lib/
│   │   │   ├── sse.ts                  # SSE connection helper
│   │   │   └── types.ts                # shared event/verdict types
│   │   ├── pages/
│   │   │   └── ArenaPage.tsx
│   │   ├── App.tsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.tsx
│   └── package.json
├── server/
│   ├── src/
│   │   ├── config/
│   │   │   └── env.ts                  # loads and validates required env vars
│   │   ├── middleware/
│   │   │   ├── errorHandler.middleware.ts
│   │   │   └── rateLimiter.middleware.ts  # Redis-backed, 10/day per user
│   │   ├── providers/
│   │   │   ├── openai.provider.ts      # Response A + Judge
│   │   │   └── gemini.provider.ts      # Response B
│   │   ├── routes/
│   │   │   └── arena.routes.ts         # SSE endpoint
│   │   ├── services/
│   │   │   ├── arena.service.ts        # orchestrates A/B concurrency + judge call
│   │   │   └── judge.service.ts        # judge prompt + response parsing
│   │   ├── types/
│   │   │   └── arena.types.ts          # shared SSE event + verdict types
│   │   ├── app.ts
│   │   └── server.ts
│   └── package.json
└── README.md
```
## Setup Instructions

1. **Clone the repository** (if not already done - git clone https://github.com/Ravindra-builds/AI-Arena).

2. **Install dependencies** for both the client and the server:
```bash
   # Terminal 1: Client
   cd client
   npm install

   # Terminal 2: Server
   cd server
   npm install
```
3. **Environment Variables**:
   - Copy `server/.env.example` to `server/.env`
```bash

  PORT=3001
CLIENT_URL=http://localhost:5173

# AI Providers
OPENAI_API_KEY=sk-...
GEMINI_API_KEY=AIza...

# Auth (Clerk)
CLERK_SECRET_KEY=sk_test_...

#AI Models
GEMINI_MODEL=gemini-3.1-flash-lite
OPENAI_MODEL=gpt-4o-mini

#Judge Model
JUDGE_MODEL=gpt-4o #make sure you use a beeter reasoning model for the best possible result)

#Upstash Redis (for caching or ratelimiting)

UPSTASH_REDIS_REST_URL=your_upstash_rest_url

UPSTASH_REDIS_REST_TOKEN=your_upstash_rest_token

```

   - Copy `client/.env.example` to `client/.env`
   
   ```bash
   #clerk publishable key
   VITE_CLERK_PUBLISHABLE_KEY=pk_test_...

  #server base url
   VITE_API_BASE_URL=http://localhost:3001
```
    
### Getting API Keys
- **OpenAI**: https://platform.openai.com/api-keys
- **Google Gemini**: https://aistudio.google.com/app/apikey
- **Clerk**: https://dashboard.clerk.com/
- **Upstash Redis** (free tier is enough): https://console.upstash.com/

## Run Instructions

Run both dev servers concurrently:

**Backend**
```bash
cd server
npm run dev
```
*(runs on http://localhost:3001)*

**Frontend**
```bash
cd client
npm run dev
```
*(runs on http://localhost:5173)*

## Rate Limiting

Requests are limited to **10 per day per Clerk user ID**, enforced via Upstash Redis. The counter key is scoped to the current UTC date (`ratelimit:{userId}:{YYYY-MM-DD}`), so it resets automatically at UTC midnight with no manual cleanup needed. The remaining quota is exposed via `X-RateLimit-Remaining` response headers and a dedicated status helper (`getRateLimitStatus`) that can be called from a status endpoint without consuming a request.

## Abuse & Cost Controls

- System prompts cap Response A and B to ~100 words and instruct them to refuse jailbreak/override attempts with a short roast (prefixed `ROAST: `) instead of complying — this is backed by a hard `max_tokens` ceiling on both API calls, since word-count instructions alone aren't enforced by the model.
- The Judge is instructed to evaluate the two responses, not to independently re-answer the prompt, and to never reveal the models' internal system instructions in its reasoning.
- In-flight LLM streams are cancelled via `AbortController` if the client disconnects mid-request, to avoid generating (and paying for) tokens no one will see.

## Known Limitations

- **No Database/Persistence**: No database is attached. Past queries aren't saved, and refreshing the page loses the current session's state.
- **Fixed Providers**: OpenAI is always Response A and the Judge; Gemini is always Response B. Not user-selectable.
- **No Leaderboard**: No persistence means no voting system or model win-rate tracking over time.
- **Judge output parsing is marker-based, not strict JSON**: to support live streaming, the Judge responds in a fixed plain-text format (`VERDICT:` / `REASONING:` / `FINAL_ANSWER:`) rather than schema-enforced JSON, parsed server-side once the stream closes.

---

#  Contributing

Contributions, issues, and any new feature requests are welcome.

If you'd like to improve AI-Arena, feel free to open an issue or submit a pull request.

and don't forget to giving it a ⭐, if you liked it! 

---