import { Element, IsoDate, Modality } from "./types";
import { baseDigit, lifePath } from "./numerology";
import { sunSign } from "./westernZodiac";
import { ANIMALS, chineseSign } from "./chineseZodiac";
import { birthCards } from "./tarot";

export interface CompatProfile {
  lifePath: number;
  sign: string;
  element: Element;
  modality: Modality;
  animal: string;
  birthCardId: number; // primary birth card
}

export interface SystemScore {
  score: number; // 0-100
  reasonKey: string; // stable key the UI/AI maps to copy
}

export interface CompatibilityScore {
  overall: number;
  numerology: SystemScore;
  western: SystemScore;
  chinese: SystemScore;
  tarot: SystemScore;
}

/** Build the minimal profile compatibility needs from a DOB alone. */
export function compatProfile(dob: IsoDate): CompatProfile {
  const w = sunSign(dob);
  return {
    lifePath: lifePath(dob),
    sign: w.sign,
    element: w.element,
    modality: w.modality,
    animal: chineseSign(dob).animal,
    birthCardId: birthCards(dob)[0].id,
  };
}

// --- numerology: life-path affinity (on base digits; masters add a bonus) ---
const LIFE_PATH_FRIENDS: Record<number, number[]> = {
  1: [3, 5, 9],
  2: [4, 6, 8],
  3: [1, 5, 9],
  4: [2, 6, 8],
  5: [1, 3, 7],
  6: [2, 4, 9],
  7: [5, 7, 9],
  8: [2, 4, 6],
  9: [1, 3, 6],
};
const LIFE_PATH_TENSION: Record<number, number[]> = {
  1: [4, 6],
  2: [5, 7],
  3: [4, 8],
  4: [1, 3, 5],
  5: [2, 4, 6],
  6: [1, 5, 7],
  7: [2, 6, 8],
  8: [3, 7, 9],
  9: [8],
};

function numerologyScore(a: number, b: number): SystemScore {
  const isMaster = (n: number) => n > 9;
  const ba = baseDigit(a);
  const bb = baseDigit(b);
  const masterBonus = (isMaster(a) ? 3 : 0) + (isMaster(b) ? 3 : 0);
  // Check both directions so the relation (and the score) stays symmetric.
  const either = (table: Record<number, number[]>) =>
    table[ba]?.includes(bb) || table[bb]?.includes(ba);
  if (ba === bb) return { score: Math.min(100, 88 + masterBonus), reasonKey: "numerology.mirror" };
  if (either(LIFE_PATH_FRIENDS))
    return { score: Math.min(100, 84 + masterBonus), reasonKey: "numerology.harmonious" };
  if (either(LIFE_PATH_TENSION))
    return { score: Math.max(0, 42 + masterBonus), reasonKey: "numerology.friction" };
  return { score: 62 + masterBonus, reasonKey: "numerology.neutral" };
}

// --- western: element + modality relations ---
const COMPLEMENTARY: [Element, Element][] = [
  ["fire", "air"],
  ["earth", "water"],
];

function westernScore(
  a: { element: Element; modality: Modality },
  b: { element: Element; modality: Modality },
): SystemScore {
  const pairMatch = (x: Element, y: Element) =>
    COMPLEMENTARY.some(([p, q]) => (p === x && q === y) || (p === y && q === x));

  let score: number;
  let reasonKey: string;
  if (a.element === b.element) {
    score = 86;
    reasonKey = `western.sameElement.${a.element}`;
  } else if (pairMatch(a.element, b.element)) {
    score = 80;
    reasonKey = "western.complementaryElements";
  } else {
    score = 48;
    reasonKey = "western.crossElements";
  }
  // Same modality within the same element amplifies; across clashing elements
  // it hardens the friction. Different modalities soften either way.
  if (a.modality === b.modality) {
    score += a.element === b.element || pairMatch(a.element, b.element) ? 4 : -6;
  } else {
    score += 2;
  }
  return { score: clamp(score), reasonKey };
}

// --- chinese: trines, six harmonies, clashes ---
const TRINES = [
  ["Rat", "Dragon", "Monkey"],
  ["Ox", "Snake", "Rooster"],
  ["Tiger", "Horse", "Dog"],
  ["Rabbit", "Goat", "Pig"],
];
const SIX_HARMONIES: [string, string][] = [
  ["Rat", "Ox"],
  ["Tiger", "Pig"],
  ["Rabbit", "Dog"],
  ["Dragon", "Rooster"],
  ["Snake", "Monkey"],
  ["Horse", "Goat"],
];

function chineseScore(a: string, b: string): SystemScore {
  const inPair = (pairs: [string, string][]) =>
    pairs.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
  if (inPair(SIX_HARMONIES)) return { score: 92, reasonKey: "chinese.secretFriends" };
  if (TRINES.some((t) => t.includes(a) && t.includes(b) && a !== b))
    return { score: 86, reasonKey: "chinese.trine" };
  if (a === b) return { score: 74, reasonKey: "chinese.sameAnimal" };
  // Clash pairs sit 6 positions apart on the 12-branch wheel.
  const ia = ANIMALS.indexOf(a);
  const ib = ANIMALS.indexOf(b);
  if (ia >= 0 && ib >= 0 && Math.abs(ia - ib) === 6) return { score: 38, reasonKey: "chinese.clash" };
  return { score: 60, reasonKey: "chinese.neutral" };
}

// --- tarot: birth-card relations among the major arcana ---
function tarotScore(a: number, b: number): SystemScore {
  if (a === b) return { score: 90, reasonKey: "tarot.sameCard" };
  if (a + b === 22 && a !== 0 && b !== 0) return { score: 84, reasonKey: "tarot.mirrorPair" };
  const reduce = (n: number) => (n > 9 ? Math.floor(n / 10) + (n % 10) : n);
  if (reduce(a) === reduce(b)) return { score: 78, reasonKey: "tarot.sharedRoot" };
  // Deterministic mild variation so distinct pairs don't all read identically.
  const wobble = (a * 7 + b * 7) % 9; // symmetric in a,b
  return { score: 52 + wobble, reasonKey: "tarot.contrasting" };
}

function clamp(n: number): number {
  return Math.max(0, Math.min(100, Math.round(n)));
}

const WEIGHTS = { numerology: 0.3, western: 0.3, chinese: 0.25, tarot: 0.15 };

export function score(a: CompatProfile, b: CompatProfile): CompatibilityScore {
  const numerology = numerologyScore(a.lifePath, b.lifePath);
  const western = westernScore(a, b);
  const chinese = chineseScore(a.animal, b.animal);
  const tarot = tarotScore(a.birthCardId, b.birthCardId);
  const overall = clamp(
    numerology.score * WEIGHTS.numerology +
      western.score * WEIGHTS.western +
      chinese.score * WEIGHTS.chinese +
      tarot.score * WEIGHTS.tarot,
  );
  return { overall, numerology, western, chinese, tarot };
}

/** Convenience for the inline widget: two DOBs → full score. */
export function scoreFromDobs(a: IsoDate, b: IsoDate): CompatibilityScore {
  return score(compatProfile(a), compatProfile(b));
}
