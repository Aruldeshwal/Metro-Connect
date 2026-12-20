import { geminiModel } from "./gemini";
import { groq } from "./groq";

export type AIProviderName = "gemini" | "groq";

const GROQ_MODELS = Array.from(
  new Set(
    [
      process.env.GROQ_MODEL,
      "openai/gpt-oss-120b",
      "openai/gpt-oss-20b",
    ].filter((m): m is string => Boolean(m))
  )
);

export async function generateWithProvider(prompt: string): Promise<{
  text: string;
  provider: AIProviderName;
}> {
  const errors: string[] = [];

  if (geminiModel) {
    try {
      const result = await geminiModel.generateContent(prompt);
      const text = result.response.text();
      if (text?.trim()) {
        return { text, provider: "gemini" };
      }
      errors.push("Gemini returned empty text");
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      console.warn("Gemini failed, falling back to Groq:", msg);
      errors.push(`Gemini: ${msg}`);
    }
  } else {
    errors.push("GEMINI_API_KEY not configured");
  }

  if (groq) {
    for (const model of GROQ_MODELS) {
      try {
        const chatCompletion = await groq.chat.completions.create({
          messages: [{ role: "user", content: prompt }],
          model,
          temperature: 0.85,
        });
        const text = chatCompletion.choices[0]?.message?.content || "";
        if (text.trim()) {
          return { text, provider: "groq" };
        }
        errors.push(`Groq (${model}) returned empty text`);
      } catch (error) {
        const msg = error instanceof Error ? error.message : String(error);
        console.warn(`Groq (${model}) failed:`, msg);
        errors.push(`Groq (${model}): ${msg}`);
      }
    }
  } else {
    errors.push("GROQ_API_KEY not configured");
  }

  throw new Error(`All AI providers failed (${errors.join("; ")})`);
}

export async function generateWithFallback(prompt: string): Promise<string> {
  const { text } = await generateWithProvider(prompt);
  return text;
}
