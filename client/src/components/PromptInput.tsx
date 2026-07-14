import React, { useState } from "react";
import { SendHorizontal, Swords } from "lucide-react";

interface PromptInputProps {
  onSubmit: (prompt: string) => void;
  disabled: boolean;
}

export const PromptInput: React.FC<PromptInputProps> = ({ onSubmit, disabled }) => {
  const [prompt, setPrompt] = useState("");
  const [focused, setFocused] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (prompt.trim() && !disabled) {
      onSubmit(prompt);
      setPrompt("");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-4xl mx-auto mt-8">
      <div
        className="glass-panel flex items-center p-2 transition-all duration-300"
        style={{
          borderColor: focused ? "rgba(139,92,246,0.35)" : "rgba(255,255,255,0.08)",
          boxShadow: focused ? "0 0 0 1px rgba(139,92,246,0.15), 0 8px 30px -12px rgba(139,92,246,0.25)" : "none",
          background: focused ? "rgba(255,255,255,0.045)" : "rgba(255,255,255,0.035)",
        }}
      >
        <Swords className="w-5 h-5 ml-3 text-amber-100 flex-shrink-0" />
        <input
          type="text"
          className="w-full bg-transparent border-none outline-none text-slate-100 placeholder-slate-500 px-4 py-3 font-body"
          placeholder="Enter a prompt to send into the arena..."
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          disabled={disabled}
        />
        <button
          type="submit"
          disabled={disabled || !prompt.trim()}
          className="glass-button p-3 ml-2 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:translate-y-0 flex-shrink-0"
        >
          <SendHorizontal className="w-5 h-5 text-white" />
        </button>
      </div>
      <p className="text-center text-xs text-slate-600 mt-3 font-mono">
        Two models answer independently · a third one judges
      </p>
    </form>
  );
};