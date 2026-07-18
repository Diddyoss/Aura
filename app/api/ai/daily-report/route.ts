import { NextResponse } from "next/server";
import { z } from "zod";
import { AURUM_VOICE, aiJson } from "@/lib/server/openrouter";
import { getAdmin } from "@/lib/server/supabaseAdmin";
import { getCache, rateLimit, setCache } from "@/lib/server/aiCache";
import { resolveUserId } from "@/lib/server/auth";

const Input = z.object({
  userId: z.string().optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  personalDay: z.number(),
  dailyCard: z.object({ name: z.string(), reversed: z.boolean() }),
  chart: z
    .object({
      name: z.string(),
      numerology: z.object({ lifePath: z.number() }).passthrough(),
      western: z.object({ sign: z.string(), element: z.string() }).passthrough(),
      chinese: z.object({ animal: z.string() }).passthrough(),
    })
    .passthrough(),
  week: z.array(z.object({ date: z.string(), rating: z.string(), personalDay: z.number() }).passthrough()),
});

const Report = z.object({
  headline: z.string(),
  energySummary: z.string(),
  love: z.string(),
  work: z.string(),
  health: z.string(),
  luckyWindow: z.string(),
  cautionNote: z.string(),
});

export async function POST(req: Request) {
  const parsed = Input.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "invalid input" }, { status: 400 });
  const { date, personalDay, dailyCard, chart, week } = parsed.data;
  const userId = await resolveUserId(parsed.data.userId);

  // One generation per user per day — check the cache before the rate limit.
  const admin = getAdmin();
  if (admin) {
    const { data } = await admin
      .from("daily_reports")
      .select("report")
      .eq("user_id", userId)
      .eq("date", date)
      .maybeSingle();
    if (data?.report) return NextResponse.json(data.report);
  } else {
    const cached = await getCache(`daily:${userId}:${date}`);
    if (cached) return NextResponse.json(cached);
  }

  if (!(await rateLimit(userId, date))) {
    return NextResponse.json({ error: "daily limit reached" }, { status: 429 });
  }

  const report = await aiJson(
    AURUM_VOICE,
    `Write today's reading (${date}) for ${chart.name.split(" ")[0]}.
Computed data (do not recompute):
- Personal day number: ${personalDay}
- Daily tarot: ${dailyCard.name}${dailyCard.reversed ? " (reversed)" : ""}
- Life path ${chart.numerology.lifePath}, ${chart.western.sign} (${chart.western.element}), Chinese ${chart.chinese.animal}
- Next 7 days: ${week.map((d) => `${d.date.slice(5)}=${d.personalDay}(${d.rating})`).join(", ")}

Return JSON: {"headline": "≤8 words", "energySummary": "exactly 2 sentences weaving the personal day and card together", "love": "1-2 sentences", "work": "1-2 sentences", "health": "1-2 sentences", "luckyWindow": "which of the next 7 days looks best and why, 1 sentence", "cautionNote": "1 gentle sentence"}`,
    Report,
  );

  if (!report) return NextResponse.json({ error: "ai unavailable" }, { status: 503 });

  if (admin) {
    await admin.from("daily_reports").upsert({ user_id: userId, date, report });
  } else {
    await setCache(`daily:${userId}:${date}`, "daily", report);
  }
  return NextResponse.json(report);
}
