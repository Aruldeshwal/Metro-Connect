export function parseAIStringArray(rawText: string, maxItems = 4): string[] {
  if (!rawText || typeof rawText !== "string") return [];

  const cleaned = rawText
    .replace(/```(?:json)?\s*/gi, "")
    .replace(/```/g, "")
    .trim();

  // Attempt 1: direct JSON parse or extract first JSON array block
  const candidates: string[] = [cleaned];
  const startIdx = cleaned.indexOf("[");
  const endIdx = cleaned.lastIndexOf("]");
  if (startIdx !== -1 && endIdx > startIdx) {
    candidates.push(cleaned.slice(startIdx, endIdx + 1));
  }

  for (const candidate of candidates) {
    try {
      const parsed = JSON.parse(candidate);
      if (Array.isArray(parsed)) {
        const items = parsed
          .map((item) =>
            typeof item === "string" ? cleanSuggestion(item) : ""
          )
          .filter(Boolean);
        if (items.length > 0) {
          return dedupe(items).slice(0, maxItems);
        }
      }
    } catch {
      // Try next strategy
    }
  }

  // Attempt 2: line-by-line list parsing (bullets / numbered lines)
  const lines = cleaned
    .split(/\r?\n/)
    .map((line) => cleanSuggestion(line))
    .filter(
      (line) =>
        line.length >= 6 &&
        !line.startsWith("[") &&
        !line.startsWith("]") &&
        !line.startsWith("{") &&
        !line.startsWith("}")
    );

  return dedupe(lines).slice(0, maxItems);
}

function cleanSuggestion(input: string): string {
  return input
    .trim()
    .replace(/^\s*(?:[-*•]|\d+[.)])\s*/, "")
    .replace(/^["'`]+|["'`,]+$/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function dedupe(items: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of items) {
    const key = item.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      out.push(item);
    }
  }
  return out;
}
