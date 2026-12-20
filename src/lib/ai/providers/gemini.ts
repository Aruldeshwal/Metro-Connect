import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = process.env.GEMINI_API_KEY;
export const DEFAULT_GEMINI_MODEL =
  process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

export function getGeminiModel(modelName = DEFAULT_GEMINI_MODEL) {
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured");
  }
  const genAI = new GoogleGenerativeAI(apiKey);
  return genAI.getGenerativeModel({ model: modelName });
}

export const geminiModel = apiKey
  ? new GoogleGenerativeAI(apiKey).getGenerativeModel({
      model: DEFAULT_GEMINI_MODEL,
    })
  : null;
