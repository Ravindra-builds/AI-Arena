export interface JudgeVerdict {
  verdict: "A" | "B" | "both_correct" | "both_incorrect";
  reasoning: string;
  final_answer: string;
}

export type ArenaSSEEvent =
  | { type: "modelA_chunk"; data: { text: string } }
  | { type: "modelB_chunk"; data: { text: string } }
  | { type: "modelA_done"; data: { fullText: string; status: "success" | "error" } }
  | { type: "modelB_done"; data: { fullText: string; status: "success" | "error" } }
  | { type: "modelA_error"; data: { message: string } }
  | { type: "modelB_error"; data: { message: string } }
  | { type: "judge_chunk"; data: { text: string } }
  | { type: "judge_done"; data: JudgeVerdict }
  | { type: "fatal_error"; data: { message: string } };

  export interface RateLimitStatus {
  total: number;
  remaining: number;
  resetAt: string;
}