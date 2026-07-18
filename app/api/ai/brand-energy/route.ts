import { NextResponse } from "next/server";
import { z } from "zod";
import { AURUM_VOICE, aiJson } from "@/lib/server/openrouter";
import { getCache, hashKey, rateLimit, setCache } from "@/lib/server/aiCache";
import { resolveUserId } from "@/lib/server/auth";

const Input = z.object({
  userId: z.string().optional(),
  primary: z.string(),
  secondary: z.string(),
  lifePath: z.number(),
  element: z.string(),
  brands: z.array(z.string()).max(12),
});

const Output = z.object({
  why: z.string(),
  stylingTips: z.string(),
  timingTips: z.string(),
});

export async function POST(req: Request) {
  const parsed = Input.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "invalid input" }, { status: 400 });
  const { primary, secondary, lifePath, element, brands } = parsed.data;

  const key = `brand:${hashKey({ primary, secondary, lifePath, element, brands })}`;
  const cached = await getCache(key);
  if (cached) return NextResponse.json(cached);

  const userId = await resolveUserId(parsed.data.userId);
  const today = new Date().toISOString().slice(0, 10);
  if (!(await rateLimit(userId, today))) {
    return NextResponse.json({ error: "daily limit reached" }, { status: 429 });
  }

  const out = await aiJson(
    AURUM_VOICE,
    `A user's brand archetype is ${primary} (secondary ${secondary}), from life path ${lifePath} and a ${element} sun sign — all pre-computed.
Matched brands: ${brands.join(", ")}.

Return JSON: {"why": "2-3 sentences on why these brands resonate with this archetype pairing", "stylingTips": "2 sentences of concrete styling guidance in this energy", "timingTips": "2 sentences on when to make purchases or debut a new look, tied to their numbers"}`,
    Output,
  );

  if (!out) return NextResponse.json({ error: "ai unavailable" }, { status: 503 });
  await setCache(key, "brand", out);
  return NextResponse.json(out);
}
