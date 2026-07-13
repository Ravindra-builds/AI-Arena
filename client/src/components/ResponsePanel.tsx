import React from "react";
import { Loader2 } from "lucide-react";

interface ResponsePanelProps {
  title: string;
  text: string;
  status: "idle" | "waiting" | "streaming" | "success" | "error";
  isStreaming: boolean;
  error?: string;
  highlight?: boolean;
}

export const ResponsePanel: React.FC<ResponsePanelProps> = ({
  title,
  text,
  status,
  isStreaming,
  error,
  highlight,
}) => {
  return (
    <div className={`glass-panel p-6 flex flex-col h-full ${highlight ? 'ring-2 ring-blue-500 shadow-blue-900/50' : ''}`}>
      <h3 className="text-xl font-semibold mb-4 text-slate-200 border-b border-glassBorder pb-2">
        {title}
      </h3>
      
      <div className="flex-grow overflow-y-auto min-h-[200px] text-slate-300 leading-relaxed whitespace-pre-wrap">
        {status === "idle" && (
          <p className="text-slate-500 italic">Waiting for prompt...</p>
        )}
        
        {status === "waiting" && (
          <div className="flex items-center text-blue-400">
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            <span>Waiting for response...</span>
          </div>
        )}

        {(status === "streaming" || status === "success") && (
          <div>
            {text}
            {isStreaming && <span className="streaming-cursor" />}
          </div>
        )}

        {status === "error" && (
          <div className="text-red-400 bg-red-900/20 p-4 rounded-md border border-red-500/30">
            <strong>Error:</strong> {error}
          </div>
        )}
      </div>
    </div>
  );
};
