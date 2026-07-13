import { streamJudge } from '../providers/openai.provider.js';
import { JudgeVerdict } from '../types/arena.types.js';

const buildJudgePrompt = (prompt: string, responseA: string, responseB: string) => {
  return `You are an impartial evaluator comparing two AI-generated responses (Response A and Response B) to the same user prompt.

You do not know and must not guess which underlying model produced each response. Evaluate purely on the merits of the content.

Evaluation criteria, in order of importance:
1. Factual accuracy
2. Completeness (does it fully answer what was asked)
3. Clarity and relevance

Do not favor a response merely for being longer or more detailed if that extra detail isn't relevant or correct.

Decide exactly one of:
- "A" — Response A is correct/better and Response B is worse or wrong
- "B" — Response B is correct/better and Response A is worse or wrong
- "both_correct" — both responses are essentially correct, even if phrased differently
- "both_incorrect" — both responses contain meaningful errors or fail to answer the prompt

Always include a final answer containing the best possible correct answer to the original prompt:
- If verdict is A or B, it should be a clean, tightened restatement of the winning response.
- If verdict is both_correct, synthesize the clearest version, optionally pulling in any unique valid detail from the other response.
- If verdict is both_incorrect, it should be your own correct, independently-derived answer.

Respond in EXACTLY this plain-text format, with nothing before or after it:

VERDICT: <A | B | both_correct | both_incorrect>
REASONING: <1-3 sentence explanation>
FINAL_ANSWER: <the best possible correct answer to the original prompt>

---

USER PROMPT:
${prompt}

---

RESPONSE A:
${responseA}

---

RESPONSE B:
${responseB}
`;
};

export const parseJudgeVerdict = (rawOutput: string): JudgeVerdict => {
  try {
    const verdictMatch = rawOutput.match(/VERDICT:\s*(.*)/i);
    const reasoningMatch = rawOutput.match(/REASONING:\s*(.*)/i);
    const finalAnswerMatch = rawOutput.match(/FINAL_ANSWER:\s*([\s\S]*)/i);

    let verdictStr = verdictMatch ? verdictMatch[1].trim() : "both_incorrect";
    if (!["A", "B", "both_correct", "both_incorrect"].includes(verdictStr)) {
      console.warn(`Invalid verdict parsed: ${verdictStr}, falling back to both_incorrect`);
      verdictStr = "both_incorrect";
    }

    return {
      verdict: verdictStr as JudgeVerdict["verdict"],
      reasoning: reasoningMatch ? reasoningMatch[1].trim() : "Unable to parse reasoning.",
      final_answer: finalAnswerMatch ? finalAnswerMatch[1].trim() : "Unable to parse final answer.",
    };
  } catch (error) {
    console.error("Failed to parse judge output", error);
    return {
      verdict: "both_incorrect",
      reasoning: "Error parsing judge response.",
      final_answer: "N/A",
    };
  }
};

export const executeJudge = async (
  prompt: string,
  responseA: string,
  responseB: string,
  onChunk: (text: string) => void
): Promise<JudgeVerdict> => {
  const systemPrompt = buildJudgePrompt(prompt, responseA, responseB);
  const rawOutput = await streamJudge(systemPrompt, onChunk);
  return parseJudgeVerdict(rawOutput);
};
