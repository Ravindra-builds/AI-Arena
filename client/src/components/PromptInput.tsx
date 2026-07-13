import React, { useState } from "react";
import { SendHorizontal } from "lucide-react";

interface PromptInputProps {
  onSubmit: (prompt: string) => void;
  disabled: boolean;
}

export const PromptInput: React.FC<PromptInputProps> = ({ onSubmit, disabled }) => {
  const [prompt, setPrompt] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (prompt.trim() && !disabled) {
      onSubmit(prompt);
      setPrompt("");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-4xl mx-auto mt-8">
      <div className="relative flex items-center glass-panel p-2">
        <input
          type="text"
          className="w-full bg-transparent border-none outline-none text-slate-100 placeholder-slate-400 px-4 py-2"
          placeholder="Enter your prompt here..."
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          disabled={disabled}
        />
        <button
          type="submit"
          disabled={disabled || !prompt.trim()}
          className="glass-button p-2 ml-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <SendHorizontal className="w-5 h-5 text-white" />
        </button>
      </div>
    </form>
  );
};
