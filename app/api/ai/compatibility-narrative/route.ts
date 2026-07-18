import { NextResponse } from "next/server";
import { z } from "zod";
import { AURUM_VOICE, aiJson } from "@/lib/server/openrouter";
import { getCache, hashKey, rateLimit, setCache } from "@/lib/server/aiCache";
import { resolveUserId } from "@/lib/server/auth";

const System = z.object({ score: z.number(), reasonKey: z.string() });
const Input = z.object({
  userId: z.string().optional(),
  yourDob: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  theirDob: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  profiles: z.object({ you: z.record(z.string(), z.unknown()), them: z.record(z.string(), z.unknown()) }),
  score: z.object({
    overall: z.number(),
    numerology: System,
    western: System,
    chinese: System,
    tarot: System,
  }),
});

const Narrative = z.object({
  numerology: z.string(),
  western: z.string(),
  chinese: z.string(),
  tarot: z.string(),
  advice: z.string(),
});

export async function POST(req: Request) {
  const parsed = Input.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "invalid input" }, { status: 400 });
  const { yourDob, theirDob, profiles, score } = parsed.data;

  // Cache keyed on the sorted DOB pair — same for either direction.
  const key = `compat:${hashKey([yourDob, theirDob].sort())}`;
  const cached = await getCache(key);
  if (cached) return NextResponse.json(cached);

  const userId = await resolveUserId(parsed.data.userId);
  const today = new Date().toISOString().slice(0, 10);
  if (!(await rateLimit(userId, today))) {
    return NextResponse.json({ error: "daily limit reached" }, { status: 429 });
  }

  const narrative = await aiJson(
    AURUM_VOICE,
    `Write a compatibility reading for two people. All scores are 0-100, pre-computed (do not recompute).
You: ${JSON.stringify(profiles.you)}
Them: ${JSON.stringify(profiles.them)}
Scores: overall ${score.overall}; numerology ${score.numerology.score} (${score.numerology.reasonKey}); western ${score.western.score} (${score.western.reasonKey}); chinese ${score.chinese.score} (${score.chinese.reasonKey}); tarot ${score.tarot.score} (${score.tarot.reasonKey}).

Return JSON: {"numerology": "one paragraph, 2-3 sentences", "western": "one paragraph", "chinese": "one paragraph", "tarot": "one paragraph", "advice": "2 sentences of practical counsel for this pairing"}`,
    Narrative,
  );

  if (!narrative) return NextResponse.json({ error: "ai unavailable" }, { status: 503 });
  await setCache(key, "compat", narrative);
  return NextResponse.json(narrative);
}
