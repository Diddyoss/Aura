"use client";

import { motion } from "framer-motion";

interface Props {
  value: number; // 0-100
  label: string;
  size?: number;
}

/** Animated radial gauge — thin gold arc on a hairline track. */
export default function RadialGauge({ value, label, size = 88 }: Props) {
  const stroke = 3;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const target = c * (1 - value / 100);

  return (
    <div className="flex flex-col items-center gap-2" style={{ width: size }}>
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--hairline)" strokeWidth={stroke} />
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke="var(--gold)"
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={c}
            initial={{ strokeDashoffset: c }}
            animate={{ strokeDashoffset: target }}
            transition={{ duration: 0.9, ease: "easeOut", delay: 0.15 }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="font-display text-xl text-gold-hi">{value}</span>
        </div>
      </div>
      <span className="text-[11px] uppercase tracking-widest text-ink-2">{label}</span>
    </div>
  );
}
