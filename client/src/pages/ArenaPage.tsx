import React from "react";
import { UserButton } from "@clerk/clerk-react";
import { PromptInput } from "../components/PromptInput";
import { ResponsePanel } from "../components/ResponsePanel";
import { JudgeVerdictPanel } from "../components/JudgeVerdictPanel";
import { useArenaStream } from "../hooks/useArenaStream";
import { useRateLimitStatus } from "../hooks/useRateLimitStatus";
import { AlertCircle, Swords } from "lucide-react";

export const ArenaPage: React.FC = () => {
  const { modelA, modelB, judge, globalError, isSessionActive, startSession } = useArenaStream();
  const { status: rateLimit, refetch: refetchRateLimit } = useRateLimitStatus();

  const handleSubmit = async (prompt: string) => {
    await startSession(prompt);
    refetchRateLimit(); // count update after the req complete
  };
  const bothStreaming = modelA.isStreaming && modelB.isStreaming;

  const badgeColor = !rateLimit
    ? ""
    : rateLimit.remaining <= 2
      ? "border-red-200 bg-red-50 text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300"
      : rateLimit.remaining <= 5
        ? "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300"
        : "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300";

  return (
    <div className="min-h-screen p-4 md:p-8 flex flex-col max-w-7xl mx-auto font-body">
      <header className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-4xl font-display font-bold flex items-center gap-3 text-slate-100">
            <Swords className="w-8 h-8 text-arenaGold-light" />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-400 via-fuchsia-300 to-teal-300">
              AI Arena
            </span>
          </h1>
          <p className="text-slate-500 mt-2 font-mono text-sm">A Self-Consistency Answer Engine.</p>
        </div>
        <div className="flex items-center gap-4">
          {rateLimit && (
                <div>
                  {rateLimit && (
                    <div
                      className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium shadow-sm transition-colors ${badgeColor}`}
                    >
                      <span
                        className={`h-2 w-2 rounded-full ${
                          rateLimit.remaining <= 2
                            ? "bg-red-500"
                            : rateLimit.remaining <= 5
                              ? "bg-amber-500"
                              : "bg-emerald-500"
                        }`}
                      />

                      {/* Mobile */}
                      <span className="sm:hidden">
                        {rateLimit.remaining}/{rateLimit.total} msg
                      </span>

                      {/* Tablet */}
                      <span className="hidden sm:inline lg:hidden">
                        {rateLimit.remaining}/{rateLimit.total} messages left
                      </span>

                      {/* Desktop */}
                      <span className="hidden lg:inline">
                        {rateLimit.remaining} of {rateLimit.total} messages left
                        today
                      </span>
                    </div>
                  )}
                </div>
              )}
          <UserButton afterSignOutUrl="/" appearance={{ elements: { avatarBox: "w-10 h-10 border-2 border-slate-700" } }} />
        </div>
      </header>

      {globalError && (
        <div className="bg-arenaCrimson/10 border border-arenaCrimson/40 text-red-200 p-4 rounded-xl mb-8 flex items-start shadow-lg">
          <AlertCircle className="w-5 h-5 mr-3 mt-0.5 flex-shrink-0 text-arenaCrimson" />
          <p>{globalError}</p>
        </div>
      )}

      <PromptInput onSubmit={handleSubmit} disabled={isSessionActive} />

      <main className="flex-grow mt-12 flex flex-col gap-8">
        <div className="relative grid grid-cols-1 md:grid-cols-2 gap-8">
          <ResponsePanel
            llm="OpenAI" model="gpt-4o-mini" title="Response A" accent="violet"
            text={modelA.text} status={modelA.status} isStreaming={modelA.isStreaming}
            error={modelA.error} highlight={judge.verdict?.verdict === "A"}
          />
          <ResponsePanel
            llm="Gemini" model="gemini-3.5-flash-lite" title="Response B" accent="teal"
            text={modelB.text} status={modelB.status} isStreaming={modelB.isStreaming}
            error={modelB.error} highlight={judge.verdict?.verdict === "B"}
          />

          {/* Signature VS orb — desktop only */}
          <div className="hidden md:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20">
            <div
              className={`w-14 h-14 rounded-full flex items-center justify-center font-display font-bold text-slate-200 text-sm border border-white/10 ${bothStreaming ? "vs-orb-pulse" : ""}`}
              style={{
                background: "linear-gradient(135deg, rgba(139,92,246,0.9), rgba(6,214,160,0.9))",
                ["--ring-color" as any]: "rgba(139,92,246,0.4)",
              }}
            >
              VS
            </div>
          </div>
        </div>

        <JudgeVerdictPanel text={judge.text} status={judge.status} isStreaming={judge.isStreaming} verdict={judge.verdict} />
      </main>
    </div>
  );
};