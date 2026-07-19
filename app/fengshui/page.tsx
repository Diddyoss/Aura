"use client";

import { useMemo, useState } from "react";
import { useProfile } from "@/store/profile";
import { ELEMENT_COLORS, KuaFormula, fourPillars, kuaProfile } from "@/lib/fengshui";
import SectionHeading from "@/components/SectionHeading";
import Skeleton from "@/components/Skeleton";
import { StaggerItem, StaggerList } from "@/components/StaggerList";

const AUSPICIOUS_LABELS = [
  { name: "Sheng Qi", meaning: "Success — wealth & vitality" },
  { name: "Tian Yi", meaning: "Health — wellbeing & recovery" },
  { name: "Yan Nian", meaning: "Bonds — love & longevity" },
  { name: "Fu Wei", meaning: "Stability — growth & clarity" },
];

const PILLAR_LABELS = ["Year", "Month", "Day", "Hour"] as const;

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

export default function FengShuiPage() {
  const { chart, hydrated } = useProfile();
  const [formula, setFormula] = useState<KuaFormula>("yang");

  const computed = useMemo(() => {
    if (!chart) return null;
    return {
      kua: kuaProfile(chart.dob, formula),
      pillars: fourPillars(chart.dob, chart.birthTime),
    };
  }, [chart, formula]);

  if (!hydrated || !chart || !computed) {
    return (
      <main className="space-y-6">
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-40 w-full" />
      </main>
    );
  }

  const { kua, pillars } = computed;
  const shownPillars = [pillars.year, pillars.month, pillars.day, pillars.hour];

  return (
    <main>
      <p className="text-xs uppercase tracking-[0.3em] text-gold-muted">Feng shui</p>
      <h1 className="mt-1 font-display text-4xl tracking-display">
        Wind & <span className="italic text-gold-hi">water</span>
      </h1>
      <p className="mt-2 text-sm text-ink-2">
        Your directions, colors and pillars — from your birth chart.
      </p>

      <StaggerList className="mt-10 space-y-10">
        {/* Kua number */}
        <StaggerItem>
          <SectionHeading>Kua number</SectionHeading>
          <div className="rounded-xl border border-hairline bg-surface p-5">
            <div className="flex items-end justify-between">
              <div className="flex items-end gap-5">
                <span className="font-display text-7xl leading-none text-gold">{kua.kua}</span>
                <div className="pb-1">
                  <p className="font-display text-lg tracking-display text-gold-hi">{kua.trigram}</p>
                  <p className="text-xs capitalize text-ink-2">
                    {cap(kua.element)} · {kua.group} group
                  </p>
                </div>
              </div>
              <div className="flex rounded-full border border-hairline p-0.5" role="group" aria-label="Kua formula">
                {(["yang", "yin"] as const).map((f) => (
                  <button
                    key={f}
                    aria-pressed={formula === f}
                    onClick={() => setFormula(f)}
                    className={`min-h-[34px] rounded-full px-3 text-xs capitalize transition-colors ${
                      formula === f ? "bg-gold-muted/20 text-gold" : "text-ink-2"
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>
            <p className="mt-4 border-t border-hairline pt-3 text-xs leading-relaxed text-ink-2">
              Tradition computes Kua by yang or yin polarity — switch to whichever chart you follow.
            </p>
          </div>
        </StaggerItem>

        {/* Directions */}
        <StaggerItem>
          <SectionHeading>Lucky directions</SectionHeading>
          <div className="grid grid-cols-2 gap-3">
            {kua.auspicious.map((dir, i) => (
              <div key={dir} className="rounded-xl border border-gold-muted/40 bg-surface p-4">
                <span className="font-display text-3xl leading-none text-gold">{dir}</span>
                <p className="mt-2 text-xs text-gold-hi">{AUSPICIOUS_LABELS[i].name}</p>
                <p className="mt-0.5 text-[11px] leading-snug text-ink-2">{AUSPICIOUS_LABELS[i].meaning}</p>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-ink-2">
            Face away from <span className="text-ink">{kua.inauspicious.join(" · ")}</span> for focused work and rest.
          </p>
        </StaggerItem>

        {/* Colors */}
        <StaggerItem>
          <SectionHeading>Supportive colors</SectionHeading>
          <div className="flex flex-wrap gap-2">
            {ELEMENT_COLORS[kua.element].map((c) => (
              <span key={c} className="rounded-full border border-hairline bg-surface px-4 py-2 text-xs">
                {c}
              </span>
            ))}
          </div>
        </StaggerItem>

        {/* Four pillars */}
        <StaggerItem>
          <SectionHeading>Four pillars</SectionHeading>
          <div className="grid grid-cols-2 gap-3">
            {shownPillars.map((p, i) =>
              p ? (
                <div key={PILLAR_LABELS[i]} className="rounded-xl border border-hairline bg-surface p-4 text-center">
                  <span className="font-display text-3xl leading-none text-gold">{p.ganZhi}</span>
                  <p className="mt-2 text-sm">
                    {cap(p.element)} {p.animal}
                  </p>
                  <p className="mt-1 text-[10px] uppercase tracking-widest text-ink-2">
                    {PILLAR_LABELS[i]} · {p.yinYang}
                  </p>
                </div>
              ) : (
                <div
                  key={PILLAR_LABELS[i]}
                  className="flex items-center justify-center rounded-xl border border-dashed border-hairline p-4"
                >
                  <p className="text-center text-[11px] leading-snug text-ink-2">
                    Recast your chart with a birth time to unlock the hour pillar
                  </p>
                </div>
              ),
            )}
          </div>
          <p className="mt-3 text-xs leading-relaxed text-ink-2">
            Day master: a <span className="capitalize text-ink">{pillars.day.yinYang} {pillars.day.element}</span>{" "}
            core — the pillar the rest of the chart is read against.
          </p>
        </StaggerItem>
      </StaggerList>
    </main>
  );
}
