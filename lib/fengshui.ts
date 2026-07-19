import { Solar } from "lunar-javascript";
import { ganInfo, zhiAnimal } from "./chineseZodiac";
import { ChineseElement, IsoDate, parseIsoDate } from "./types";

/** Eight compass directions used by the Eight Mansions (Ba Zhai) school. */
export type Direction = "N" | "NE" | "E" | "SE" | "S" | "SW" | "W" | "NW";

/**
 * The Kua formula differs by yin/yang polarity (traditionally male = yang,
 * female = yin). Onboarding doesn't ask, so callers offer both.
 */
export type KuaFormula = "yang" | "yin";

interface TrigramDef {
  trigram: string;
  element: ChineseElement;
  group: "east" | "west";
  /** Best first: Sheng Qi, Tian Yi, Yan Nian, Fu Wei. */
  auspicious: [Direction, Direction, Direction, Direction];
}

/** Eight Mansions table. Kua 5 never occurs (remapped to 2 or 8). */
const TRIGRAMS: Record<number, TrigramDef> = {
  1: { trigram: "Kan", element: "water", group: "east", auspicious: ["SE", "E", "S", "N"] },
  2: { trigram: "Kun", element: "earth", group: "west", auspicious: ["NE", "W", "NW", "SW"] },
  3: { trigram: "Zhen", element: "wood", group: "east", auspicious: ["S", "N", "SE", "E"] },
  4: { trigram: "Xun", element: "wood", group: "east", auspicious: ["N", "S", "E", "SE"] },
  6: { trigram: "Qian", element: "metal", group: "west", auspicious: ["W", "NE", "SW", "NW"] },
  7: { trigram: "Dui", element: "metal", group: "west", auspicious: ["NW", "SW", "NE", "W"] },
  8: { trigram: "Gen", element: "earth", group: "west", auspicious: ["SW", "NW", "W", "NE"] },
  9: { trigram: "Li", element: "fire", group: "east", auspicious: ["E", "SE", "N", "S"] },
};

const ALL_DIRECTIONS: Direction[] = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];

/** Signature palette for each element. */
export const ELEMENT_COLORS: Record<ChineseElement, string[]> = {
  wood: ["Green", "Teal"],
  fire: ["Crimson", "Burnt orange"],
  earth: ["Ochre", "Terracotta"],
  metal: ["White", "Gold"],
  water: ["Deep blue", "Obsidian"],
};

function digitSum(n: number): number {
  while (n > 9) {
    let s = 0;
    for (let m = n; m > 0; m = Math.floor(m / 10)) s += m % 10;
    n = s;
  }
  return n;
}

/**
 * Kua (Ming Gua) number from the lunar birth year. Digit-sum method:
 * yang = 11 − s, yin = 4 + s, reduced to one digit; 5 remaps to 2 (yang)
 * or 8 (yin) since the centre palace has no trigram.
 */
export function kuaNumber(lunarYear: number, formula: KuaFormula): number {
  const s = digitSum(lunarYear);
  const k = digitSum(formula === "yang" ? 11 - s : 4 + s);
  if (k === 5) return formula === "yang" ? 2 : 8;
  return k;
}

export interface KuaProfile {
  kua: number;
  trigram: string;
  element: ChineseElement;
  group: "east" | "west";
  /** Best first: Sheng Qi, Tian Yi, Yan Nian, Fu Wei. */
  auspicious: Direction[];
  inauspicious: Direction[];
}

/**
 * Full Eight Mansions profile for a solar birth date. Uses lunar new year
 * boundaries for the birth year, consistent with chineseSign().
 */
export function kuaProfile(dob: IsoDate, formula: KuaFormula): KuaProfile {
  const { year, month, day } = parseIsoDate(dob);
  const lunarYear = Solar.fromYmd(year, month, day).getLunar().getYear();
  const kua = kuaNumber(lunarYear, formula);
  const def = TRIGRAMS[kua];
  return {
    kua,
    trigram: def.trigram,
    element: def.element,
    group: def.group,
    auspicious: [...def.auspicious],
    inauspicious: ALL_DIRECTIONS.filter((d) => !def.auspicious.includes(d)),
  };
}

export interface Pillar {
  /** Stem + branch, e.g. "辛亥". */
  ganZhi: string;
  element: ChineseElement;
  yinYang: "yin" | "yang";
  animal: string;
}

export interface FourPillars {
  year: Pillar;
  month: Pillar;
  day: Pillar;
  /** Null when no birth time was given at onboarding. */
  hour: Pillar | null;
}

/**
 * Ba Zi pillars for a solar birth date and optional "HH:MM" birth time.
 * The year pillar follows the Li Chun boundary (standard for Ba Zi), which
 * can differ from the lunar-new-year boundary used for the zodiac sign.
 */
export function fourPillars(dob: IsoDate, birthTime: string | null): FourPillars {
  const { year, month, day } = parseIsoDate(dob);
  // Accepts "HH:MM" and "HH:MM:SS" (Postgres time serialization), range-checked.
  const time = birthTime ? /^([01]\d|2[0-3]):([0-5]\d)(?::[0-5]\d)?$/.exec(birthTime) : null;
  const solar = Solar.fromYmdHms(year, month, day, time ? +time[1] : 0, time ? +time[2] : 0, 0);
  const ec = solar.getLunar().getEightChar();
  const pillar = (gan: string, zhi: string): Pillar => ({
    ganZhi: gan + zhi,
    ...ganInfo(gan),
    animal: zhiAnimal(zhi),
  });
  return {
    year: pillar(ec.getYearGan(), ec.getYearZhi()),
    month: pillar(ec.getMonthGan(), ec.getMonthZhi()),
    day: pillar(ec.getDayGan(), ec.getDayZhi()),
    hour: time ? pillar(ec.getTimeGan(), ec.getTimeZhi()) : null,
  };
}
