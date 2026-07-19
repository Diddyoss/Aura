"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Grid3x3 } from "lucide-react";
import { useProfile } from "@/store/profile";
import { toIsoDate } from "@/lib/types";
import { personalDay } from "@/lib/numerology";
import { dailyCard } from "@/lib/tarot";
import { next7Days } from "@/lib/favorableDates";
import { scoreFromDobs } from "@/lib/compatibility";
import { ACTIVITY_LABELS, PERSONAL_DAY_MEANINGS, greetingFor } from "@/lib/copy";
import { DailyReport, aiFetch } from "@/lib/client/ai";
import TarotFlipCard from "@/components/TarotFlipCard";
import SectionHeading from "@/components/SectionHeading";
import Skeleton from "@/components/Skeleton";
import { StaggerItem, StaggerList } from "@/components/StaggerList";

export default function HomePage() {
  const { chart, userId, hydrated } = useProfile();
  const [today, setToday] = useState<string | null>(null);
  const [report, setReport] = useState<DailyReport | null>(null);
  const [reportPending, setReportPending] = useState(true);

  useEffect(() => setToday(toIsoDate(new Date())), []);

  const computed = useMemo(() => {
    if (!chart || !userId || !today) return null;
    return {
      day: personalDay(chart.dob, today),
      daily: dailyCard(userId, today),
      week: next7Days(chart.dob, today),
    };
  }, [chart, userId, today]);

  useEffect(() => {
    if (!chart || !computed || !today) return;
    let cancelled = false;
    aiFetch<DailyReport>("/api/ai/daily-report", {
      userId: userId ?? undefined,
      chart,
      date: today,
      personalDay: computed.day,
      dailyCard: { name: computed.daily.card.name, reversed: computed.daily.reversed },
      week: computed.week,
    }).then((r) => {
      if (!cancelled) {
        setReport(r);
        setReportPending(false);
      }
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [computed]);

  if (!hydrated || !chart || !computed) {
    return (
      <main className="space-y-8">
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-52 w-full" />
      </main>
    );
  }

  const firstName = chart.name.split(" ")[0];
  const meaning = PERSONAL_DAY_MEANINGS[computed.day] ?? "";

  return (
    <main className="space-y-10">
      <StaggerList className="space-y-10">
        {/* Greeting + personal day */}
        <StaggerItem>
          <p className="text-xs uppercase tracking-[0.3em] text-gold-muted">
            {new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}
          </p>
          <h1 className="mt-1 font-display text-4xl tracking-display">
            {greetingFor(new Date().getHours())},{" "}
            <span className="italic text-gold-hi">{firstName}</span>
          </h1>
          <div className="mt-6 flex items-end gap-5 rounded-xl border border-hairline bg-surface p-5">
            <span className="font-display text-7xl leading-none text-gold">{computed.day}</span>
            <div className="min-w-0 flex-1 pb-1">
              <p className="text-[10px] uppercase tracking-[0.25em] text-ink-2">Personal day</p>
              <div className="mt-1 min-h-[2.5rem] text-sm leading-snug">
                {reportPending ? (
                  <Skeleton className="h-10 w-full" />
                ) : (
                  <span className="text-ink">{report?.energySummary ?? meaning}</span>
                )}
              </div>
            </div>
          </div>
        </StaggerItem>

        {/* Daily tarot */}
        <StaggerItem>
          <SectionHeading>Card of the day</SectionHeading>
          <TarotFlipCard card={computed.daily.card} reversed={computed.daily.reversed} />
        </StaggerItem>

        {/* 7-day energy chips */}
        <StaggerItem>
          <SectionHeading>The week ahead</SectionHeading>
          <div className="flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none]">
            {computed.week.map((d) => {
              const dt = new Date(d.date + "T00:00:00");
              return (
                <div
                  key={d.date}
                  className={`flex min-w-[68px] flex-col items-center gap-1 rounded-lg border px-2 py-3 ${
                    d.rating === "favorable" ? "border-gold-muted/70 bg-surface" : "border-hairline bg-surface"
                  }`}
                >
                  <span className="text-[10px] uppercase text-ink-2">
                    {dt.toLocaleDateString(undefined, { weekday: "short" })}
                  </span>
                  <span className={`font-display text-lg ${d.rating === "favorable" ? "text-gold" : "text-ink"}`}>
                    {d.personalDay}
                  </span>
                  <span className="text-[9px] text-ink-2">
                    {d.rating === "caution" ? "ease off" : ACTIVITY_LABELS[d.activities[0]]}
                  </span>
                </div>
              );
            })}
          </div>
        </StaggerItem>

        {/* Quick compatibility */}
        <StaggerItem>
          <SectionHeading>Quick match</SectionHeading>
          <QuickMatch dob={chart.dob} />
        </StaggerItem>

        {/* Calculators link */}
        <StaggerItem>
          <Link
            href="/calculators"
            className="flex min-h-[44px] items-center justify-between rounded-xl border border-hairline bg-surface p-5 transition-colors hover:border-gold-muted/60"
          >
            <div className="flex items-center gap-3">
              <Grid3x3 size={18} strokeWidth={1.5} className="text-gold" />
              <div>
                <p className="font-display text-lg tracking-display">The Oracle</p>
                <p className="text-xs text-ink-2">Nine calculators for love, money, timing and more</p>
              </div>
            </div>
            <ArrowRight size={16} strokeWidth={1.5} className="text-ink-2" />
          </Link>
        </StaggerItem>
      </StaggerList>
    </main>
  );
}

function QuickMatch({ dob }: { dob: string }) {
  const [other, setOther] = useState("");
  const result = useMemo(
    () => (/^\d{4}-\d{2}-\d{2}$/.test(other) ? scoreFromDobs(dob, other) : null),
    [dob, other],
  );

  return (
    <div className="rounded-xl border border-hairline bg-surface p-5">
      <label className="text-xs text-ink-2">Their date of birth</label>
      <div className="mt-2 flex items-center gap-4">
        <input
          type="date"
          value={other}
          onChange={(e) => setOther(e.target.value)}
          className="min-h-[44px] flex-1 border-b border-hairline bg-transparent pb-2 text-lg outline-none focus:border-gold-muted"
        />
        <div className="w-16 text-right">
          {result ? (
            <span className="font-display text-4xl text-gold">{result.overall}</span>
          ) : (
            <span className="font-display text-4xl text-hairline">—</span>
          )}
        </div>
      </div>
      {result && (
        <Link href="/compatibility" className="mt-3 inline-flex items-center gap-1 text-xs text-gold-muted hover:text-gold">
          Full report <ArrowRight size={12} strokeWidth={1.5} />
        </Link>
      )}
    </div>
  );
}
