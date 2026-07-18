// Server-side only — OpenRouter chat-completions helper (OpenAI-compatible).
import { z } from "zod";

const PRIMARY_MODEL = () => process.env.OPENROUTER_MODEL || "google/gemini-3-flash-preview";
const FALLBACK_MODEL = "deepseek/deepseek-chat";

/** Strip ```json fences the model may wrap around its output. */
export function stripFences(text: string): string {
  return text
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/```\s*$/, "")
    .trim();
}

async function callModel(model: string, system: string, user: string): Promise<string | null> {
  const key = process.env.OPENROUTER_API_KEY;
  if (!key) return null;
  try {
    const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        "HTTP-Referer": process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
        "X-Title": "Aurum",
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
        response_format: { type: "json_object" },
        max_tokens: 1200,
        temperature: 0.8,
      }),
      signal: AbortSignal.timeout(30_000),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data?.choices?.[0]?.message?.content ?? null;
  } catch {
    return null;
  }
}

/**
 * Ask for JSON matching `schema`. Tries the primary model, then one fallback,
 * validating each response — returns null when both fail so callers can serve
 * their local fallback copy. The model NEVER computes numbers: every prompt
 * passes pre-computed data in and asks only for prose.
 */
export async function aiJson<S extends z.ZodTypeAny>(
  system: string,
  user: string,
  schema: S,
): Promise<z.infer<S> | null> {
  for (const model of [PRIMARY_MODEL(), FALLBACK_MODEL]) {
    const raw = await callModel(model, system, user);
    if (!raw) continue;
    try {
      const parsed = schema.safeParse(JSON.parse(stripFences(raw)));
      if (parsed.success) return parsed.data;
    } catch {
      // fall through to the next model
    }
  }
  return null;
}

export const AURUM_VOICE =
  "You write for Aurum, a refined numerology/zodiac/tarot app. Voice: warm, literary, " +
  "specific, never generic horoscope filler; no emoji; second person. All numbers and " +
  "scores are pre-computed and given to you — never invent or recalculate them. " +
  "Respond with JSON only, exactly matching the requested shape.";
