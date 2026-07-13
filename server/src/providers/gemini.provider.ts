import { GoogleGenAI } from "@google/genai";
import { config } from "../config/env.js";

const ai = new GoogleGenAI({});

export const streamGemini = async (
  prompt: string,
  onChunk: (text: string) => void
): Promise<string> => {
  const response = await ai.models.generateContentStream({
    model: "gemini-2.0-flash",
    contents: prompt,
  });

  let fullText = "";

  for await (const chunk of response) {
    const chunkText = chunk.text ?? "";
    fullText += chunkText;
    onChunk(chunkText);
  }

  return fullText;
};