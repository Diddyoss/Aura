import { NextResponse } from "next/server";
import { z } from "zod";
import { AURUM_VOICE, aiJson } from "@/lib/server/openrouter";
import { getCache, hashKey, rateLimit, setCache } from "@/lib/server/aiCache";
import { resolveUserId } from "@/lib/server/auth";

const Input = z.object({
  userId: z.string().optional(),
  calcType: z.string().max(32),
  result: z.record(z.string(), z.unknown()),
});

const Insight = z.object({ insight: z.string() });

export async function POST(req: Request) {
  const parsed = Input.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "invalid input" }, { status: 400 });
  const { calcType, result } = parsed.data;
  const userId = await resolveUserId(parsed.data.userId);

  const key = `calc:${userId}:${calcType}:${hashKey(result)}`;
  const cached = await getCache(key);
  if (cached) return NextResponse.json(cached);

  const today = new Date().toISOString().slice(0, 10);
  if (!(await rateLimit(userId, today))) {
    return NextResponse.json({ error: "daily limit reached" }, { status: 429 });
  }

  const insight = await aiJson(
    AURUM_VOICE,
    `Write a tailored ~120-word interpretation for the "${calcType}" calculator.
Computed result (do not recompute anything): ${JSON.stringify(result)}

Return JSON: {"insight": "one flowing paragraph, about 120 words, specific to these numbers"}`,
    Insight,
  );

  if (!insight) return NextResponse.json({ error: "ai unavailable" }, { status: 503 });
  await setCache(key, "calc", insight);
  return NextResponse.json(insight);
}
