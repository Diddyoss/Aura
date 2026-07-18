/** Shared types for the divination engines. Dates are ISO "YYYY-MM-DD" strings
 *  everywhere to avoid timezone drift between server and client. */

export type IsoDate = string; // "YYYY-MM-DD"

export interface DateParts {
  year: number;
  month: number; // 1-12
  day: number; // 1-31
}

export interface NumerologyChart {
  lifePath: number;
  expression: number;
  soulUrge: number;
  personality: number;
  maturity: number;
}

export type Element = "fire" | "earth" | "air" | "water";
export type Modality = "cardinal" | "fixed" | "mutable";

export interface WesternSign {
  sign: string;
  element: Element;
  modality: Modality;
  rulingPlanet: string;
  decan: 1 | 2 | 3;
}

export type ChineseElement = "wood" | "fire" | "earth" | "metal" | "water";

export interface ChineseSign {
  animal: string;
  element: ChineseElement;
  yinYang: "yin" | "yang";
}

export interface TarotCard {
  id: number; // 0-77; 0-21 = major arcana
  name: string;
  arcana: "major" | "minor";
  suit: "none" | "wands" | "cups" | "swords" | "pentacles";
  number: number; // majors 0-21; minors 1-14 (11 page, 12 knight, 13 queen, 14 king)
  upright: string;
  reversed: string;
  keywords: string[];
}

/** The full computed chart persisted after onboarding. */
export interface UserChart {
  name: string;
  dob: IsoDate;
  birthTime: string | null; // "HH:MM" or null
  numerology: NumerologyChart;
  western: WesternSign;
  chinese: ChineseSign;
  birthCards: number[]; // tarot card ids, primary first
}

export function parseIsoDate(iso: IsoDate): DateParts {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) throw new Error(`Invalid ISO date: ${iso}`);
  const parts = { year: +m[1], month: +m[2], day: +m[3] };
  if (parts.month < 1 || parts.month > 12 || parts.day < 1 || parts.day > 31) {
    throw new Error(`Invalid ISO date: ${iso}`);
  }
  return parts;
}

export function toIsoDate(d: Date): IsoDate {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
