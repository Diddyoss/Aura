"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { useProfile } from "@/store/profile";
import { compatProfile, score } from "@/lib/compatibility";
import { REASON_COPY } from "@/lib/copy";
import { CompatibilityNarrative, aiFetch } from "@/lib/client/ai";
import RadialGauge from "@/components/RadialGauge";
import SectionHeading from "@/components/SectionHeading";
import Skeleton from "@/components/Skeleton";

export default function CompatibilityPage() {
  const { chart, userId, hydrated } = useProfile();
  const [theirDob, setTheirDob] = useState("");
  const [narrative, setNarrative] = useState<CompatibilityNarrative | null>(null);
  const [narrativePending, setNarrativePending] = useState(false);

  const valid = /^\d{4}-\d{2}-\d{2}$/.test(theirDob);

  const result = useMemo(() => {
    if (!chart || !valid) return null;
    try {
      const a = compatProfile(chart.dob);
      const b = compatProfile(theirDob);
      return { a, b, s: score(a, b) };
    } catch {
      return null;
    }
  }, [chart, valid, theirDob]);

  useEffect(() => {
    if (!result || !chart) return;
    setNarrative(null);
    setNarrativePending(true);
    let cancelled = false;
    const t = setTimeout(() => {
      aiFetch<CompatibilityNarrative>("/api/ai/compatibility-narrative", {
        userId: userId ?? undefined,
        yourDob: chart.dob,
        theirDob,
        profiles: { you: result.a, them: result.b },
        score: result.s,
      }).then((r) => {
        if (!cancelled) {
          setNarrative(r);
          setNarrativePending(false);
        }
      });
    }, 600);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result?.s.overall, theirDob]);

  if (!hydrated || !chart) {
    return (
      <main className="space-y-6">
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-14 w-full" />
      </main>
    );
  }

  const systems = result
    ? ([
        ["Numbers", result.s.numerology],
        ["Western", result.s.western],
        ["Chinese", result.s.chinese],
        ["Tarot", result.s.tarot],
      ] as const)
    : null;

  const narrativeText: Record<string, string | undefined> = {
    Numbers: narrative?.numerology,
    Western: narrative?.western,
    Chinese: narrative?.chinese,
    Tarot: narrative?.tarot,
  };

  return (
    <main>
      <h1 className="font-display text-4xl tracking-display">
        Two <span className="italic text-gold-hi">charts</span>, one story
      </h1>
      <p className="mt-2 text-sm text-ink-2">
        Your birth date is read from your chart — add theirs.
      </p>

      <label className="mt-8 block text-xs uppercase tracking-widest text-ink-2">
        Their date of birth
      </label>
      <input
        type="date"
        value={theirDob}
        onChange={(e) => setTheirDob(e.target.value)}
        className="mt-2 min-h-[44px] w-full border-b border-hairline bg-transparent pb-2 font-display text-xl tracking-display outline-none focus:border-gold-muted"
      />

      {result && systems && (
        <motion.div
          key={theirDob}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="mt-10 space-y-10"
        >
          {/* Overall */}
          <div className="flex flex-col items-center gap-2 rounded-xl border border-hairline bg-surface py-8">
            <RadialGauge value={result.s.overall} label="overall" size={128} />
            <p className="mt-2 px-8 text-center text-sm text-ink-2">
              {result.a.sign} · {result.a.animal} · path {result.a.lifePath}
              <span className="mx-2 text-gold-muted">×</span>
              {result.b.sign} · {result.b.animal} · path {result.b.lifePath}
            </p>
          </div>

          {/* Per-system gauges + narrative */}
          <div>
            <SectionHeading>By system</SectionHeading>
            <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-4">
              {systems.map(([label, sys]) => (
                <RadialGauge key={label} value={sys.score} label={label} />
              ))}
            </div>
            <div className="mt-8 space-y-5">
              {systems.map(([label, sys]) => (
                <div key={label} className="border-t border-hairline pt-4">
                  <p className="text-[10px] uppercase tracking-[0.25em] text-gold-muted">{label}</p>
                  <div className="mt-1.5 min-h-[2.5rem] text-sm leading-relaxed text-ink-2">
                    {narrativePending ? (
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-3/4" />
                      </div>
                    ) : (
                      <span>{narrativeText[label] ?? REASON_COPY[sys.reasonKey] ?? ""}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Advice */}
          <div className="rounded-xl border border-gold-muted/50 bg-surface p-5">
            <p className="text-[10px] uppercase tracking-[0.25em] text-gold-muted">Counsel</p>
            <div className="mt-2 min-h-[2.5rem] text-sm leading-relaxed">
              {narrativePending ? (
                <div className="space-y-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-2/3" />
                </div>
              ) : (
                <span>
                  {narrative?.advice ??
                    "Every pairing is a practice. Lead with the system that scored highest and let it carry the rest."}
                </span>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </main>
  );
}
