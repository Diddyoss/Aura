"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import type { TarotCard } from "@/lib/types";

interface Props {
  card: TarotCard;
  reversed: boolean;
}

/** Tap-to-flip tarot card: 3D rotateY with preserve-3d, back face first. */
export default function TarotFlipCard({ card, reversed }: Props) {
  const [flipped, setFlipped] = useState(false);
  const meaning = reversed ? card.reversed : card.upright;

  return (
    <button
      onClick={() => setFlipped((f) => !f)}
      className="perspective-1000 block w-full text-left"
      aria-label={flipped ? `${card.name} — tap to hide` : "Reveal your daily card"}
    >
      <motion.div
        className="preserve-3d relative h-52 w-full"
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
      >
        {/* Back of the deck (shown first) */}
        <div className="backface-hidden absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-xl border border-hairline bg-surface">
          <div className="flex h-14 w-14 items-center justify-center rounded-full border border-gold-muted">
            <Sparkles size={22} strokeWidth={1.25} className="text-gold" />
          </div>
          <p className="text-xs uppercase tracking-[0.2em] text-ink-2">Tap to reveal</p>
        </div>

        {/* Face */}
        <div
          className="backface-hidden absolute inset-0 flex flex-col justify-between rounded-xl border border-gold-muted/60 bg-surface p-5"
          style={{ transform: "rotateY(180deg)" }}
        >
          <div>
            <p className="text-[10px] uppercase tracking-[0.25em] text-gold-muted">
              {card.arcana === "major" ? "Major Arcana" : card.suit}
              {reversed ? " · reversed" : ""}
            </p>
            <h3 className={`font-display text-2xl tracking-display text-gold-hi ${reversed ? "italic" : ""}`}>
              {card.name}
            </h3>
          </div>
          <p className="text-sm leading-relaxed text-ink-2">{meaning}</p>
          <div className="flex gap-2">
            {card.keywords.slice(0, 3).map((k) => (
              <span key={k} className="rounded-full border border-hairline px-2.5 py-0.5 text-[10px] text-ink-2">
                {k}
              </span>
            ))}
          </div>
        </div>
      </motion.div>
    </button>
  );
}
