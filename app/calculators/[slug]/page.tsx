"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { calcBySlug } from "@/lib/calculators";
import { toIsoDate } from "@/lib/types";
import { useProfile } from "@/store/profile";
import { BrandEnergyInsight, CalculatorInsight, aiFetch } from "@/lib/client/ai";
import Skeleton from "@/components/Skeleton";

function defaultInput(kind: string, dob: string | undefined): string {
  const now = new Date();
  switch (kind) {
    case "date":
      return kind === "date" && dob ? dob : toIsoDate(now);
    case "month":
      return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    case "year":
      return String(now.getFullYear());
    default:
      return "";
  }
}

export default function CalculatorPage() {
  const { slug } = useParams<{ slug: string }>();
  const calc = calcBySlug(slug);
  const { chart, userId, hydrated } = useProfile();
  const [input, setInput] = useState<string | null>(null);
  const [insight, setInsight] = useState<string | null>(null);
  const [insightPending, setInsightPending] = useState(false);

  useEffect(() => {
    if (!calc || input !== null) return;
    // Sensible defaults: own DOB only for brand-energy; today/this month/this year otherwise.
    const dobDefault = calc.slug === "brand-energy" ? chart?.dob : undefined;
    setInput(defaultInput(calc.input.kind, dobDefault));
  }, [calc, chart, input]);

  const valid = useMemo(() => {
    if (!calc || input === null) return false;
    switch (calc.input.kind) {
      case "date":
        return /^\d{4}-\d{2}-\d{2}$/.test(input);
      case "month":
        return /^\d{4}-\d{2}$/.test(input);
      case "year":
        return /^\d{4}$/.test(input);
      case "name":
        return input.trim().length >= 2;
    }
  }, [calc, input]);

  const result = useMemo(() => {
    if (!calc || !chart || !valid || input === null) return null;
    try {
      return calc.compute(chart, input.trim());
    } catch {
      return null;
    }
  }, [calc, chart, valid, input]);

  // Fetch the AI interpretation for the current computed result (debounced).
  useEffect(() => {
    if (!result || !calc) return;
    setInsight(null);
    setInsightPending(true);
    let cancelled = false;
    const t = setTimeout(() => {
      // Brand energy has its own richer route; everything else shares one.
      const req =
        calc.slug === "brand-energy"
          ? aiFetch<BrandEnergyInsight>("/api/ai/brand-energy", {
              userId: userId ?? undefined,
              ...result.aiPayload,
              type: undefined,
            }).then((r) =>
              r ? [r.why, r.stylingTips, r.timingTips].filter(Boolean).join(" ") : null,
            )
          : aiFetch<CalculatorInsight>("/api/ai/calculator-insight", {
              userId: userId ?? undefined,
              calcType: calc.slug,
              result: result.aiPayload,
            }).then((r) => r?.insight ?? null);
      req.then((text) => {
        if (!cancelled) {
          setInsight(text);
          setInsightPending(false);
        }
      });
    }, 500);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(result?.aiPayload)]);

  if (!calc) notFound();
  if (!hydrated || !chart || input === null) {
    return (
      <main className="space-y-6">
        <Skeleton className="h-8 w-1/2" />
        <Skeleton className="h-14 w-full" />
        <Skeleton className="h-64 w-full" />
      </main>
    );
  }

  return (
    <main>
      <Link href="/calculators" className="mb-6 inline-flex min-h-[44px] items-center gap-2 text-sm text-ink-2 hover:text-ink">
        <ArrowLeft size={16} strokeWidth={1.5} /> The Oracle
      </Link>

      <h1 className="font-display text-3xl tracking-display">{calc.name}</h1>
      <p className="mt-1 text-sm text-ink-2">{calc.tagline}</p>

      <label className="mt-8 block text-xs uppercase tracking-widest text-ink-2">
        {calc.input.label}
      </label>
      <input
        type={calc.input.kind === "name" ? "text" : calc.input.kind === "year" ? "number" : calc.input.kind}
        value={input}
        min={calc.input.kind === "year" ? 1900 : undefined}
        max={calc.input.kind === "year" ? 2100 : undefined}
        placeholder={calc.input.kind === "name" ? "e.g. Ada Lovelace" : undefined}
        onChange={(e) => setInput(e.target.value)}
        className="mt-2 min-h-[44px] w-full border-b border-hairline bg-transparent pb-2 font-display text-xl tracking-display outline-none placeholder:text-ink-2/40 focus:border-gold-muted"
      />

      <AnimatePresence mode="wait">
        {result && (
          <motion.div
            key={JSON.stringify(result.lines)}
            initial={{ opacity: 0, y: 12, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="mt-8 rounded-xl border border-hairline bg-surface p-6"
          >
            <div className="flex items-end justify-between gap-4">
              <span
                className={`font-display leading-none text-gold ${
                  result.numeral.length > 3 ? "text-3xl tracking-display" : "text-7xl"
                }`}
              >
                {result.numeral}
              </span>
              <span className="pb-1 text-right text-[11px] uppercase tracking-widest text-ink-2">
                {result.caption}
              </span>
            </div>

            <div className="mt-6 space-y-3">
              {result.lines.map((l) => (
                <div key={l.label} className="flex items-baseline justify-between gap-4 border-t border-hairline pt-3">
                  <span className="shrink-0 text-xs text-ink-2">{l.label}</span>
                  <span className="text-right text-sm">{l.value}</span>
                </div>
              ))}
            </div>

            <div className="mt-6 border-t border-gold-muted/40 pt-4">
              <p className="text-[10px] uppercase tracking-[0.25em] text-gold-muted">Reading</p>
              <div className="mt-2 min-h-[3.75rem] text-sm leading-relaxed text-ink-2">
                {insightPending ? (
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-5/6" />
                    <Skeleton className="h-4 w-2/3" />
                  </div>
                ) : (
                  <span>{insight ?? result.note}</span>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
