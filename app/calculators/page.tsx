"use client";

import Link from "next/link";
import {
  Banknote,
  Briefcase,
  Dices,
  Heart,
  HeartPulse,
  type LucideIcon,
  Plane,
  Sparkles,
  Tag,
  Type,
} from "lucide-react";
import { CALCULATORS } from "@/lib/calculators";
import SectionHeading from "@/components/SectionHeading";
import { StaggerItem, StaggerList } from "@/components/StaggerList";

const ICONS: Record<string, LucideIcon> = {
  love: Heart,
  career: Briefcase,
  money: Banknote,
  health: HeartPulse,
  "travel-dates": Plane,
  "name-analysis": Type,
  "lucky-numbers": Dices,
  "personal-year": Sparkles,
  "brand-energy": Tag,
};

export default function CalculatorsPage() {
  return (
    <main>
      <h1 className="font-display text-4xl tracking-display">
        The <span className="italic text-gold-hi">Oracle</span>
      </h1>
      <p className="mt-2 text-sm text-ink-2">One question in, one reading out.</p>

      <div className="mt-8">
        <SectionHeading>Calculators</SectionHeading>
        <StaggerList className="grid grid-cols-2 gap-3">
          {CALCULATORS.map((c) => {
            const Icon = ICONS[c.slug] ?? Sparkles;
            return (
              <StaggerItem key={c.slug}>
                <Link
                  href={`/calculators/${c.slug}`}
                  className="flex min-h-[110px] flex-col justify-between rounded-xl border border-hairline bg-surface p-4 transition-colors hover:border-gold-muted/60"
                >
                  <Icon size={18} strokeWidth={1.5} className="text-gold" />
                  <div>
                    <p className="font-display text-base tracking-display">{c.name}</p>
                    <p className="mt-0.5 text-[11px] leading-snug text-ink-2">{c.tagline}</p>
                  </div>
                </Link>
              </StaggerItem>
            );
          })}
        </StaggerList>
      </div>
    </main>
  );
}
