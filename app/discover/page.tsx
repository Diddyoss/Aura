"use client";

import { useState } from "react";
import facts from "@/lib/data/facts.json";
import SectionHeading from "@/components/SectionHeading";
import { StaggerItem, StaggerList } from "@/components/StaggerList";

interface Fact {
  id: number;
  category: string;
  title: string;
  text: string;
  number: number;
}

const FACTS = facts as Fact[];
const CATEGORIES = ["all", ...Array.from(new Set(FACTS.map((f) => f.category)))];

export default function DiscoverPage() {
  const [category, setCategory] = useState("all");
  const shown = category === "all" ? FACTS : FACTS.filter((f) => f.category === category);

  return (
    <main>
      <h1 className="font-display text-4xl tracking-display">
        Numerology in the <span className="italic text-gold-hi">world</span>
      </h1>
      <p className="mt-2 text-sm text-ink-2">Leaders, dates and moments — by the numbers.</p>

      <div className="mt-6 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={`min-h-[34px] shrink-0 rounded-full border px-4 text-xs capitalize transition-colors ${
              category === c ? "border-gold-muted text-gold" : "border-hairline text-ink-2"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="mt-8">
        <SectionHeading>Fact cards</SectionHeading>
        <StaggerList key={category} className="space-y-3">
          {shown.map((f) => (
            <StaggerItem key={f.id}>
              <article className="flex gap-4 rounded-xl border border-hairline bg-surface p-5">
                <span className="font-display text-4xl leading-none text-gold">{f.number}</span>
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-[0.25em] text-gold-muted">{f.category}</p>
                  <h3 className="mt-0.5 font-display text-base tracking-display">{f.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-2">{f.text}</p>
                </div>
              </article>
            </StaggerItem>
          ))}
        </StaggerList>
      </div>
    </main>
  );
}
