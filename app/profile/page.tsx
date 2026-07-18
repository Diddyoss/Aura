"use client";

import { LogOut } from "lucide-react";
import { useProfile } from "@/store/profile";
import { cardById } from "@/lib/tarot";
import { ARCHETYPE_TAGLINES } from "@/lib/copy";
import { archetypesFor } from "@/lib/brandEnergy";
import SectionHeading from "@/components/SectionHeading";
import Skeleton from "@/components/Skeleton";
import { StaggerItem, StaggerList } from "@/components/StaggerList";

const NUMBER_LABELS: [keyof import("@/lib/types").NumerologyChart, string][] = [
  ["lifePath", "Life path"],
  ["expression", "Expression"],
  ["soulUrge", "Soul urge"],
  ["personality", "Personality"],
  ["maturity", "Maturity"],
];

export default function ProfilePage() {
  const { chart, hydrated, clearProfile } = useProfile();

  if (!hydrated || !chart) {
    return (
      <main className="space-y-6">
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-40 w-full" />
      </main>
    );
  }

  const dobLong = new Date(chart.dob + "T00:00:00").toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const archetypes = archetypesFor(chart.numerology.lifePath, chart.western.element);

  return (
    <main>
      <p className="text-xs uppercase tracking-[0.3em] text-gold-muted">Your chart</p>
      <h1 className="mt-1 font-display text-4xl tracking-display">
        <span className="italic text-gold-hi">{chart.name}</span>
      </h1>
      <p className="mt-1 text-sm text-ink-2">
        {dobLong}
        {chart.birthTime ? ` · ${chart.birthTime}` : ""}
      </p>

      <StaggerList className="mt-10 space-y-10">
        {/* Numerology */}
        <StaggerItem>
          <SectionHeading>Numbers</SectionHeading>
          <div className="grid grid-cols-3 gap-3">
            {NUMBER_LABELS.map(([key, label]) => (
              <div key={key} className="rounded-xl border border-hairline bg-surface p-4 text-center">
                <span className="font-display text-4xl leading-none text-gold">
                  {chart.numerology[key]}
                </span>
                <p className="mt-2 text-[10px] uppercase tracking-widest text-ink-2">{label}</p>
              </div>
            ))}
            <div className="rounded-xl border border-hairline bg-surface p-4 text-center">
              <span className="font-display text-lg leading-tight text-gold-hi">{archetypes.primary}</span>
              <p className="mt-2 text-[10px] uppercase tracking-widest text-ink-2">Archetype</p>
            </div>
          </div>
        </StaggerItem>

        {/* Western zodiac */}
        <StaggerItem>
          <SectionHeading>Western zodiac</SectionHeading>
          <div className="rounded-xl border border-hairline bg-surface p-5">
            <div className="flex items-baseline justify-between">
              <h3 className="font-display text-2xl tracking-display text-gold-hi">{chart.western.sign}</h3>
              <span className="text-xs text-ink-2">decan {chart.western.decan}</span>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-3 border-t border-hairline pt-4 text-center">
              <div>
                <p className="text-sm capitalize">{chart.western.element}</p>
                <p className="mt-1 text-[10px] uppercase tracking-widest text-ink-2">Element</p>
              </div>
              <div>
                <p className="text-sm capitalize">{chart.western.modality}</p>
                <p className="mt-1 text-[10px] uppercase tracking-widest text-ink-2">Modality</p>
              </div>
              <div>
                <p className="text-sm">{chart.western.rulingPlanet}</p>
                <p className="mt-1 text-[10px] uppercase tracking-widest text-ink-2">Ruler</p>
              </div>
            </div>
          </div>
        </StaggerItem>

        {/* Chinese zodiac */}
        <StaggerItem>
          <SectionHeading>Chinese zodiac</SectionHeading>
          <div className="rounded-xl border border-hairline bg-surface p-5">
            <h3 className="font-display text-2xl tracking-display text-gold-hi">
              {chart.chinese.element[0].toUpperCase() + chart.chinese.element.slice(1)} {chart.chinese.animal}
            </h3>
            <p className="mt-1 text-xs capitalize text-ink-2">
              {chart.chinese.yinYang} polarity · 60-year sexagenary cycle
            </p>
          </div>
        </StaggerItem>

        {/* Birth cards */}
        <StaggerItem>
          <SectionHeading>Birth cards</SectionHeading>
          <div className="space-y-3">
            {chart.birthCards.map((id) => {
              const card = cardById(id);
              return (
                <div key={id} className="flex items-center gap-4 rounded-xl border border-hairline bg-surface p-4">
                  <span className="w-8 shrink-0 text-center font-display text-2xl text-gold">
                    {card.number}
                  </span>
                  <div className="min-w-0">
                    <p className="font-display text-base tracking-display">{card.name}</p>
                    <p className="truncate text-xs text-ink-2">{card.upright}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </StaggerItem>

        {/* Archetype note + reset */}
        <StaggerItem>
          <p className="text-xs leading-relaxed text-ink-2">
            Brand archetype: <span className="text-ink">{archetypes.primary}</span> (
            {ARCHETYPE_TAGLINES[archetypes.primary]}) with a {archetypes.secondary} undertone.
          </p>
          <button
            onClick={() => {
              if (confirm("Start over with a new chart? Your current profile will be cleared.")) {
                clearProfile();
              }
            }}
            className="mt-6 inline-flex min-h-[44px] items-center gap-2 text-xs text-ink-2 hover:text-ink"
          >
            <LogOut size={14} strokeWidth={1.5} /> Recast my chart
          </button>
        </StaggerItem>
      </StaggerList>
    </main>
  );
}
