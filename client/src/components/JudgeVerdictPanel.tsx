import React from "react";
import { Loader2, Scale, Trophy, AlertTriangle, CheckCircle2 } from "lucide-react";
import type { JudgeVerdict } from "../lib/types";

interface JudgeVerdictPanelProps {
  text: string;
  status: "idle" | "waiting" | "streaming" | "success" | "error";
  isStreaming: boolean;
  verdict?: JudgeVerdict;
}

export const JudgeVerdictPanel: React.FC<JudgeVerdictPanelProps> = ({
  text,
  status,
  isStreaming,
  verdict,
}) => {
  const renderVerdictBadge = (v: string) => {
    switch (v) {
      case "A":
        return (
          <div className="inline-flex items-center px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30">
            <Trophy className="w-4 h-4 mr-2" /> Response A Wins
          </div>
        );
      case "B":
        return (
          <div className="inline-flex items-center px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30">
            <Trophy className="w-4 h-4 mr-2" /> Response B Wins
          </div>
        );
      case "both_correct":
        return (
          <div className="inline-flex items-center px-3 py-1 rounded-full bg-green-500/20 text-green-300 border border-green-500/30">
            <CheckCircle2 className="w-4 h-4 mr-2" /> Both Correct
          </div>
        );
      case "both_incorrect":
      default:
        return (
          <div className="inline-flex items-center px-3 py-1 rounded-full bg-red-500/20 text-red-300 border border-red-500/30">
            <AlertTriangle className="w-4 h-4 mr-2" /> Both Incorrect
          </div>
        );
    }
  };

  return (
    <div className="glass-panel p-6 mt-8 relative overflow-hidden">
      {/* Decorative background element */}
      <div className="absolute -top-24 -right-24 w-48 h-48 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

      <h3 className="text-2xl font-bold mb-6 text-slate-100 flex items-center border-b border-glassBorder pb-4">
        <Scale className="w-6 h-6 mr-3 text-blue-400" />
        Judge Verdict
      </h3>

      <div className="min-h-[150px] text-slate-300">
        {status === "idle" && (
          <p className="text-slate-500 italic">Waiting for models to complete...</p>
        )}

        {status === "waiting" && (
          <div className="flex items-center text-blue-400">
            <Loader2 className="w-5 h-5 mr-3 animate-spin" />
            <span>Evaluating responses...</span>
          </div>
        )}

        {status === "streaming" && (
          <div className="whitespace-pre-wrap font-mono text-sm opacity-80">
            {text}
            <span className="streaming-cursor" />
          </div>
        )}

        {status === "success" && verdict && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center">
              <span className="text-slate-400 font-semibold w-24">Verdict:</span>
              {renderVerdictBadge(verdict.verdict)}
            </div>
            
            <div>
              <span className="block text-slate-400 font-semibold mb-2">Reasoning:</span>
              <p className="text-slate-200 leading-relaxed bg-slate-900/50 p-4 rounded-lg border border-slate-800">
                {verdict.reasoning}
              </p>
            </div>

            <div>
              <span className="block text-slate-400 font-semibold mb-2">Final Synthesized Answer:</span>
              <div className="text-slate-100 leading-relaxed bg-blue-950/20 p-5 rounded-lg border border-blue-900/30 shadow-inner">
                {verdict.final_answer}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
