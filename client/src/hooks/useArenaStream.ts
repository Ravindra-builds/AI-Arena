import { useState, useCallback } from "react";
import { useAuth } from "@clerk/clerk-react";
import { createArenaSSEConnection } from "../lib/sse";
import type { JudgeVerdict } from "../lib/types";

interface PanelState {
  text: string;
  isStreaming: boolean;
  status: "idle" | "waiting" | "streaming" | "success" | "error";
  error?: string;
}

export const useArenaStream = () => {
  const { getToken } = useAuth();
  
  const [modelA, setModelA] = useState<PanelState>({ text: "", isStreaming: false, status: "idle" });
  const [modelB, setModelB] = useState<PanelState>({ text: "", isStreaming: false, status: "idle" });
  const [judge, setJudge] = useState<PanelState & { verdict?: JudgeVerdict }>({ text: "", isStreaming: false, status: "idle" });
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [isSessionActive, setIsSessionActive] = useState(false);

  const startSession = useCallback(async (prompt: string) => {
    const token = await getToken();
    if (!token) {
      setGlobalError("You must be logged in to start a session.");
      return;
    }

    // Reset states
    setModelA({ text: "", isStreaming: false, status: "waiting" });
    setModelB({ text: "", isStreaming: false, status: "waiting" });
    setJudge({ text: "", isStreaming: false, status: "waiting" });
    setGlobalError(null);
    setIsSessionActive(true);

    createArenaSSEConnection(
      prompt,
      token,
      (event) => {
        switch (event.type) {
          case "modelA_chunk":
            setModelA((prev) => ({ ...prev, text: prev.text + event.data.text, status: "streaming", isStreaming: true }));
            break;
          case "modelB_chunk":
            setModelB((prev) => ({ ...prev, text: prev.text + event.data.text, status: "streaming", isStreaming: true }));
            break;
          case "modelA_done":
            setModelA((prev) => ({ ...prev, isStreaming: false, status: event.data.status }));
            break;
          case "modelB_done":
            setModelB((prev) => ({ ...prev, isStreaming: false, status: event.data.status }));
            break;
          case "modelA_error":
            setModelA((prev) => ({ ...prev, error: event.data.message, status: "error", isStreaming: false }));
            break;
          case "modelB_error":
            setModelB((prev) => ({ ...prev, error: event.data.message, status: "error", isStreaming: false }));
            break;
          case "judge_chunk":
            setJudge((prev) => ({ ...prev, text: prev.text + event.data.text, status: "streaming", isStreaming: true }));
            break;
          case "judge_done":
            setJudge((prev) => ({ ...prev, isStreaming: false, status: "success", verdict: event.data }));
            break;
          case "fatal_error":
            setGlobalError(event.data.message);
            setIsSessionActive(false);
            break;
        }
      },
      () => {
        setIsSessionActive(false);
      }
    );
  }, [getToken]);

  return {
    modelA,
    modelB,
    judge,
    globalError,
    isSessionActive,
    startSession
  };
};
