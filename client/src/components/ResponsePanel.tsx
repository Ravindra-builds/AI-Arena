import React from "react";
import { Loader2 } from "lucide-react";
import { MarkdownRenderer } from "./MarkdownRenderer";
import { Img } from "katex/src/domTree.js";

type Accent = "violet" | "teal";

const ACCENT_MAP: Record<Accent, { text: string; ring: string; glow: string; badgeBg: string }> = {
  violet: { text: "#A78BFA", ring: "#8B5CF6", glow: "rgba(139,92,246,0.45)", badgeBg: "rgba(139,92,246,0.15)" },
  teal:   { text: "#34F5C5", ring: "#06D6A0", glow: "rgba(6,214,160,0.45)",  badgeBg: "rgba(6,214,160,0.15)" },
};

interface ResponsePanelProps {
  llm: string;
  model: string;
  title: string;
  accent: Accent;
  text: string;
  status: "idle" | "waiting" | "streaming" | "success" | "error";
  isStreaming: boolean;
  error?: string;
  highlight?: boolean;
}

export const ResponsePanel: React.FC<ResponsePanelProps> = ({
  llm,
  model,
  title,
  accent,
  text,
  status,
  isStreaming,
  error,
  highlight,
}) => {
  const c = ACCENT_MAP[accent];

  return (
    <div
      className="glass-panel p-6 flex flex-col h-full relative overflow-hidden transition-shadow duration-500"
      style={highlight ? { boxShadow: `0 0 0 1.5px ${c.ring}, 0 0 40px -6px ${c.glow}` } : undefined}
    >
      <div className="corner-glow -top-16 -left-16" style={{ background: c.glow }} />

      <div className="relative z-10 flex items-center justify-between mb-4 pb-3 border-b border-glassBorder">
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-lg flex items-center justify-center font-display font-bold text-sm flex-shrink-0"
            style={{ background: c.badgeBg, color: c.text, border: `1px solid ${c.ring}55` }}
          >
            {title === "Response A" ? <img src="/chatgpt-icon.png" alt="A" className="h-full w-full"/> : <img src="/google-gemini-icon.png" alt="B" className="h-full w-full" /> }
          </div>
          <div>
            <h3 className="text-base font-display font-semibold text-slate-100 leading-tight">{title}</h3>
            <p className="text-xs text-slate-400 font-mono"><b>{llm}</b>·{model}</p>
          </div>
        </div>
        {status === "streaming" && (
          <span
            className="text-[10px] font-mono px-2 py-1 rounded-full uppercase tracking-wider"
            style={{ color: c.text, background: c.badgeBg }}
          >
            live
          </span>
        )}
      </div>

      <div className="relative z-10 flex-grow overflow-y-auto min-h-[200px] text-slate-300 leading-relaxed">
        {status === "idle" && (
          <p className="text-slate-600 italic font-body">Waiting for a prompt to enter the arena…</p>
        )}

        {status === "waiting" && (
          <div className="flex items-center gap-2 font-body" style={{ color: c.text }}>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Generating response…</span>
          </div>
        )}

         {(status === "streaming" || status === "success") && (
          <MarkdownRenderer content={text} isStreaming={isStreaming} accentColor={c.ring} />
        )}

        {status === "error" && (
          <div className="text-shadow-arenaCrimson-light bg-arenaCrimson/8 p-4 rounded-lg border border-arenaCrimson/30 font-body">
            <strong className="text-amber-100">⚠ Error:</strong> {error}
          </div>
        )}
      </div>
    </div>
  );
};