import React from "react";
import { UserButton } from "@clerk/clerk-react";
import { PromptInput } from "../components/PromptInput";
import { ResponsePanel } from "../components/ResponsePanel";
import { JudgeVerdictPanel } from "../components/JudgeVerdictPanel";
import { useArenaStream } from "../hooks/useArenaStream";
import { AlertCircle, Swords } from "lucide-react";

export const ArenaPage: React.FC = () => {
  const { modelA, modelB, judge, globalError, isSessionActive, startSession } = useArenaStream();
  const bothStreaming = modelA.isStreaming && modelB.isStreaming;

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
        <UserButton afterSignOutUrl="/" appearance={{ elements: { avatarBox: "w-10 h-10 border-2 border-slate-700" } }} />
      </header>

      {globalError && (
        <div className="bg-arenaCrimson/10 border border-arenaCrimson/40 text-red-200 p-4 rounded-xl mb-8 flex items-start shadow-lg">
          <AlertCircle className="w-5 h-5 mr-3 mt-0.5 flex-shrink-0 text-arenaCrimson" />
          <p>{globalError}</p>
        </div>
      )}

      <PromptInput onSubmit={startSession} disabled={isSessionActive} />

      <main className="flex-grow mt-12 flex flex-col gap-8">
        <div className="relative grid grid-cols-1 md:grid-cols-2 gap-8">
          <ResponsePanel
            llm="OpenAI" model="gpt-4o-mini" title="Response A" accent="violet"
            text={modelA.text} status={modelA.status} isStreaming={modelA.isStreaming}
            error={modelA.error} highlight={judge.verdict?.verdict === "A"}
          />
          <ResponsePanel
            llm="Gemini" model="gemini-3.5-flash" title="Response B" accent="teal"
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