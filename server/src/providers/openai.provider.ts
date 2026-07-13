import OpenAI from "openai";
import { config } from '../config/env.js';

const openai = new OpenAI({
  apiKey: config.openaiApiKey,
});

export const streamOpenAI = async (
  prompt: string,
  onChunk: (text: string) => void
): Promise<string> => {
  const stream = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "user", content: prompt }],
    stream: true,
  });

  let fullText = "";
  for await (const chunk of stream) {
    const content = chunk.choices[0]?.delta?.content || "";
    if (content) {
      fullText += content;
      onChunk(content);
    }
  }

  return fullText;
};

export const streamJudge = async (
  systemPrompt: string,
  onChunk: (text: string) => void
): Promise<string> => {
  const stream = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [{ role: "system", content: systemPrompt }],
    stream: true,
    temperature: 0.1,
  });

  let fullText = "";
  for await (const chunk of stream) {
    const content = chunk.choices[0]?.delta?.content || "";
    if (content) {
      fullText += content;
      onChunk(content);
    }
  }

  return fullText;
};
