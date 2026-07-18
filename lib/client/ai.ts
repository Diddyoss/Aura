"use client";

/**
 * Thin client for the /api/ai routes. Every call returns null on any failure
 * (route missing, no API key, rate limited, network) — screens always render
 * a computed local fallback instead, so AI is strictly additive.
 */
export async function aiFetch<T>(path: string, body: unknown): Promise<T | null> {
  try {
    const res = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export interface DailyReport {
  headline: string;
  energySummary: string;
  love: string;
  work: string;
  health: string;
  luckyWindow: string;
  cautionNote: string;
}

export interface CompatibilityNarrative {
  numerology: string;
  western: string;
  chinese: string;
  tarot: string;
  advice: string;
}

export interface CalculatorInsight {
  insight: string;
}

export interface BrandEnergyInsight {
  why: string;
  stylingTips: string;
  timingTips: string;
}
