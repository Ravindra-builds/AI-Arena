import React from "react";
import { Loader2, Scale, Trophy, AlertTriangle, CheckCircle2 } from "lucide-react";
import type { JudgeVerdict } from "../lib/types";
import { MarkdownRenderer } from "./MarkdownRenderer";

interface JudgeVerdictPanelProps {
  text: string;
  status: "idle" | "waiting" | "streaming" | "success" | "error";
  isStreaming: boolean;
  verdict?: JudgeVerdict;
}

const VERDICT_STYLE: Record<string, { label: string; color: string; bg: string; border: string; icon: React.ReactNode }> = {
  A: { label: "Response A wins", color: "#A78BFA", bg: "rgba(139,92,246,0.12)", border: "#8B5CF6", icon: <Trophy className="w-4 h-4 mr-2" /> },
  B: { label: "Response B wins", color: "#34F5C5", bg: "rgba(6,214,160,0.12)", border: "#06D6A0", icon: <Trophy className="w-4 h-4 mr-2" /> },
  both_correct: { label: "Both correct", color: "#FDE68A", bg: "rgba(251,191,36,0.12)", border: "#FBBF24", icon: <CheckCircle2 className="w-4 h-4 mr-2" /> },
  both_incorrect: { label: "Both incorrect", color: "#FB7185", bg: "rgba(244,63,94,0.12)", border: "#F43F5E", icon: <AlertTriangle className="w-4 h-4 mr-2" /> },
};

export const JudgeVerdictPanel: React.FC<JudgeVerdictPanelProps> = ({ text, status, isStreaming, verdict }) => {
  const badge = (v: string) => {
    const s = VERDICT_STYLE[v] ?? VERDICT_STYLE.both_incorrect;
    return (
      <div
        className="inline-flex items-center px-4 py-1.5 rounded-full font-display font-semibold text-sm"
        style={{ color: s.color, background: s.bg, border: `1px solid ${s.border}55` }}
      >
        {s.icon} {s.label}
      </div>
    );
  };

  return (
    <div
      className="glass-panel p-6 mt-8 relative overflow-hidden"
      style={{ borderColor: status === "success" ? "rgba(251,191,36,0.25)" : undefined }}
    >
      <div className="corner-glow -top-24 -right-24" style={{ background: "rgba(251,191,36,0.3)" }} />

      <h3 className="relative z-10 text-xl font-display font-bold mb-6 text-slate-100 flex items-center border-b border-glassBorder pb-4">
        <Scale className="w-5 h-5 mr-3 text-arenaGold" />
        Judge's Verdict
        <span className="ml-auto flex gap-1 text-xs font-mono text-slate-500 uppercase tracking-wider"><img src="/chatgpt-icon.png" alt="J" className="w-4 h-4"/> gpt-4.1-mini · arbiter</span>
      </h3>

      <div className="relative z-10 min-h-[150px] text-slate-300">
        {status === "idle" && (
          <p className="text-slate-600 italic">⚖️ Standing by until both responses are in…</p>
        )}

        {status === "waiting" && (
          <div className="flex items-center text-arenaGold">
            <Loader2 className="w-5 h-5 mr-3 animate-spin" />
            <span className="font-body">Weighing both responses…</span>
          </div>
        )}

        {status === "streaming" && (
          <div className="whitespace-pre-wrap font-mono text-sm text-slate-400">
            {text}
            <span className="streaming-cursor" style={{ color: "#FBBF24" }} />
          </div>
        )}

        {status === "success" && verdict && (
          <div className="space-y-6 animate-reveal">
            <div className="flex items-center gap-4">
              <span className="text-slate-500 font-display font-medium text-sm uppercase tracking-wide">Verdict</span>
              {badge(verdict.verdict)}
            </div>

            
            <div>
              <span className="block text-slate-500 font-display font-medium text-sm uppercase tracking-wide mb-2">Reasoning</span>
              <div className="bg-black/20 p-4 rounded-lg border border-white/5">
                <MarkdownRenderer content={verdict.reasoning} accentColor="#FBBF24" />
              </div>
            </div>

            <div>
              <span className="block text-slate-500 font-display font-medium text-sm uppercase tracking-wide mb-2">
                🏆 Final answer
              </span>
              <div className="bg-gradient-to-br from-arenaGold/10 to-transparent p-5 rounded-lg border border-arenaGold/25 shadow-inner">
                <MarkdownRenderer content={verdict.final_answer} accentColor="#FBBF24" />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};