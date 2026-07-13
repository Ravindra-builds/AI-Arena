import React from "react";
import { UserButton } from "@clerk/clerk-react";
import { PromptInput } from "../components/PromptInput";
import { ResponsePanel } from "../components/ResponsePanel";
import { JudgeVerdictPanel } from "../components/JudgeVerdictPanel";
import { useArenaStream } from "../hooks/useArenaStream";
import { AlertCircle } from "lucide-react";

export const ArenaPage: React.FC = () => {
  const { modelA, modelB, judge, globalError, isSessionActive, startSession } = useArenaStream();

  return (
    <div className="min-h-screen p-4 md:p-8 flex flex-col max-w-7xl mx-auto">
      <header className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-4xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-indigo-500 tracking-tight">
            AI Arena
          </h1>
          <p className="text-slate-400 mt-2">A/B Testing & Impartial AI Judging</p>
        </div>
        <UserButton afterSignOutUrl="/" appearance={{ elements: { avatarBox: "w-10 h-10 border-2 border-slate-700" } }} />
      </header>

      {globalError && (
        <div className="bg-red-950/50 border border-red-500/50 text-red-200 p-4 rounded-lg mb-8 flex items-start shadow-lg">
          <AlertCircle className="w-5 h-5 mr-3 mt-0.5 flex-shrink-0" />
          <p>{globalError}</p>
        </div>
      )}

      <PromptInput onSubmit={startSession} disabled={isSessionActive} />

      <main className="flex-grow mt-12 flex flex-col gap-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 h-full">
          <ResponsePanel
            title="Response A"
            text={modelA.text}
            status={modelA.status}
            isStreaming={modelA.isStreaming}
            error={modelA.error}
            highlight={judge.verdict?.verdict === "A"}
          />
          <ResponsePanel
            title="Response B"
            text={modelB.text}
            status={modelB.status}
            isStreaming={modelB.isStreaming}
            error={modelB.error}
            highlight={judge.verdict?.verdict === "B"}
          />
        </div>

        <JudgeVerdictPanel
          text={judge.text}
          status={judge.status}
          isStreaming={judge.isStreaming}
          verdict={judge.verdict}
        />
      </main>
    </div>
  );
};
