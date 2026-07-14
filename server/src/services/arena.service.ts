import { streamOpenAI } from '../providers/openai.provider.js';
import { streamGemini } from '../providers/gemini.provider.js';
import { executeJudge } from './judge.service.js';
import { ArenaSSEEvent } from '../types/arena.types.js';

export const runArenaSession = async (
  prompt: string,
  emitEvent: (event: ArenaSSEEvent) => void
) => {
  let responseA = "";
  let responseB = "";
  let successA = false;
  let successB = false;

  const promiseA = streamOpenAI(prompt, (text) => {
    emitEvent({ type: "modelA_chunk", data: { text } });
  })
    .then((text) => {
      responseA = text;
      successA = true;
      emitEvent({ type: "modelA_done", data: { fullText: text, status: "success" } });
    })
    .catch((error) => {
      console.error("Model A Error:", error);
      emitEvent({ type: "modelA_error", data: { message:"Having an issue with the LLM please try after sometime"} });
      emitEvent({ type: "modelA_done", data: { fullText: "", status: "error" } });
    });

  const promiseB = streamGemini(prompt, (text) => {
    emitEvent({ type: "modelB_chunk", data: { text } });
  })
    .then((text) => {
      responseB = text;
      successB = true;
      emitEvent({ type: "modelB_done", data: { fullText: text, status: "success" } });
    })
    .catch((error) => {
      console.error("Model B Error:", error);
      emitEvent({ type: "modelB_error", data: { message:"Having an issue with the LLM please try after sometime"} });
      emitEvent({ type: "modelB_done", data: { fullText: "", status: "error" } });
    });

  // Wait for both models to complete
  await Promise.allSettled([promiseA, promiseB]);

  if (!successA && !successB) {
    emitEvent({ type: "fatal_error", data: { message: "Both models failed to generate a response." } });
    return;
  }

  // Run the Judge
  try {
    const verdict = await executeJudge(prompt, responseA, responseB, (text) => {
      emitEvent({ type: "judge_chunk", data: { text } });
    });
    
    emitEvent({ type: "judge_done", data: verdict });
  } catch (error: any) {
    console.error("Judge Error:", error);
    emitEvent({ type: "fatal_error", data: { message: "Judge evaluation failed: " + error.message } });
  }
};
