# AI Arena

AI Arena is a full-stack web application designed to be a single-session, stateless comparison tool for Large Language Models. When a user submits a prompt, the application concurrently sends it to two distinct models—OpenAI (Model A) and Gemini (Model B). The responses are streamed side-by-side in real-time, allowing the user to watch both models "type" their answers simultaneously.

Once both Model A and Model B have finished generating their responses, a third LLM (OpenAI, acting as an impartial Judge) steps in. The Judge receives both responses stripped of any identifying provider information. It then streams a verdict, a concise reasoning for its decision, and a final synthesized "best answer" directly to the UI.

This project is built to demonstrate complex Server-Sent Events (SSE) orchestration, concurrent AI streaming, and dark-themed glassmorphic UI design. 

## Tech Stack
*   **Frontend**: Vite + React (TypeScript)
*   **Backend**: Node.js + Express (TypeScript)
*   **Authentication**: Clerk
*   **AI Models**:
    *   Model A: OpenAI SDK
    *   Model B: Gemini SDK (`@google/generative-ai`)
    *   Judge: OpenAI SDK
*   **Styling**: Tailwind CSS (Dark theme, glassmorphism)

## Folder Structure

```
ai-arena/
├── client/                 # Vite + React Frontend
│   ├── src/
│   │   ├── components/     # UI Components (PromptInput, Panels)
│   │   ├── hooks/          # Custom hooks (useArenaStream)
│   │   ├── lib/            # Utilities and SSE handler
│   │   ├── pages/          # Main application pages
│   │   └── ...
│   └── package.json
├── server/                 # Express Backend
│   ├── src/
│   │   ├── config/         # Environment loading
│   │   ├── middleware/     # Auth, rate limiting, errors
│   │   ├── providers/      # LLM wrappers (OpenAI, Gemini)
│   │   ├── routes/         # API routes
│   │   ├── services/       # Core business logic (Arena & Judge orchestration)
│   │   ├── types/          # Shared interfaces
│   │   └── ...
│   └── package.json
└── README.md
```

## Setup Instructions

1.  **Clone the repository** (if not already done).
2.  **Install dependencies** for both the client and the server:
    ```bash
    # Terminal 1: Client
    cd client
    npm install

    # Terminal 2: Server
    cd server
    npm install
    ```
3.  **Environment Variables**:
    *   Copy `server/.env.example` to `server/.env` and fill in the required API keys.
    *   Copy `client/.env.example` to `client/.env` and fill in your Clerk publishable key.

### Getting API Keys
*   **OpenAI**: [https://platform.openai.com/api-keys](https://platform.openai.com/api-keys)
*   **Google Gemini**: [https://aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey)
*   **Clerk**: [https://dashboard.clerk.com/](https://dashboard.clerk.com/)

## Run Instructions

You will need to run both the frontend and backend development servers concurrently.

**Start the Backend**:
```bash
cd server
npm run dev
```
*(The server will typically run on http://localhost:3001)*

**Start the Frontend**:
```bash
cd client
npm run dev
```
*(The frontend will typically run on http://localhost:5173)*

## Rate Limiting

The application currently includes an **in-memory** rate limiter keyed by the authenticated Clerk User ID (e.g., max 10 requests per 10 minutes) to prevent abuse. 
*   **Swapping to Redis**: The rate limiter is designed behind a simple middleware interface (`server/src/middleware/rateLimiter.middleware.ts`). To upgrade to Redis for multi-instance deployments, you can replace the in-memory store in that file with `redis` or `ioredis`, keeping the middleware contract identical.

## Known Limitations

*   **No Database/Persistence**: There is no database attached to this project. Past queries cannot be saved, and refreshing the page will lose the current session's state.
*   **Fixed Providers**: The application uses OpenAI as Model A and the Judge, and Gemini as Model B. The user cannot select or change these models from the UI.
*   **No Leaderboard**: As there is no persistence, there is no voting system or leaderboard for tracking the "winning" models over time.
