import { IsoDate, NumerologyChart, parseIsoDate } from "./types";

export const MASTER_NUMBERS = [11, 22, 33] as const;

/** Pythagorean letter values: A=1..I=9, J=1..R=9, S=1..Z=8. */
export function letterValue(ch: string): number {
  const code = ch.toUpperCase().charCodeAt(0);
  if (code < 65 || code > 90) return 0;
  return ((code - 65) % 9) + 1;
}

export function sumDigits(n: number): number {
  let s = 0;
  for (const d of String(Math.abs(n))) s += +d;
  return s;
}

/** Reduce to a single digit, preserving master numbers 11/22/33 at every step. */
export function reduceNumber(n: number, keepMasters = true): number {
  while (n > 9) {
    if (keepMasters && (MASTER_NUMBERS as readonly number[]).includes(n)) return n;
    n = sumDigits(n);
  }
  return n;
}

/** Master numbers collapse to their base digit for matching/lookup purposes. */
export function baseDigit(n: number): number {
  return n > 9 ? reduceNumber(sumDigits(n), false) : n;
}

/**
 * Y counts as a vowel when it is not adjacent to another vowel (so "Lynn" has
 * vowel Y, "Yolanda"'s leading Y acts as a consonant).
 */
function isVowelAt(word: string, i: number): boolean {
  const ch = word[i].toUpperCase();
  if ("AEIOU".includes(ch)) return true;
  if (ch !== "Y") return false;
  const prev = word[i - 1]?.toUpperCase() ?? "";
  const next = word[i + 1]?.toUpperCase() ?? "";
  return !"AEIOU".includes(prev) && !"AEIOU".includes(next);
}

function nameLetters(fullName: string): { word: string; index: number }[] {
  const out: { word: string; index: number }[] = [];
  for (const word of fullName.split(/[^a-zA-Z]+/).filter(Boolean)) {
    for (let i = 0; i < word.length; i++) out.push({ word, index: i });
  }
  return out;
}

function sumName(fullName: string, filter: "all" | "vowels" | "consonants"): number {
  let sum = 0;
  for (const { word, index } of nameLetters(fullName)) {
    const vowel = isVowelAt(word, index);
    if (filter === "vowels" && !vowel) continue;
    if (filter === "consonants" && vowel) continue;
    sum += letterValue(word[index]);
  }
  return reduceNumber(sum);
}

/** Life path: month, day, year reduced separately (masters kept), then summed and reduced. */
export function lifePath(dob: IsoDate): number {
  const { year, month, day } = parseIsoDate(dob);
  return reduceNumber(reduceNumber(month) + reduceNumber(day) + reduceNumber(sumDigits(year)));
}

export function expression(fullName: string): number {
  return sumName(fullName, "all");
}

export function soulUrge(fullName: string): number {
  return sumName(fullName, "vowels");
}

export function personality(fullName: string): number {
  return sumName(fullName, "consonants");
}

export function maturity(dob: IsoDate, fullName: string): number {
  return reduceNumber(lifePath(dob) + expression(fullName));
}

/** Personal year: birth month + birth day + current calendar year, reduced. */
export function personalYear(dob: IsoDate, on: IsoDate): number {
  const b = parseIsoDate(dob);
  const t = parseIsoDate(on);
  return reduceNumber(reduceNumber(b.month) + reduceNumber(b.day) + reduceNumber(sumDigits(t.year)));
}

export function personalMonth(dob: IsoDate, on: IsoDate): number {
  const t = parseIsoDate(on);
  return reduceNumber(personalYear(dob, on) + reduceNumber(t.month));
}

export function personalDay(dob: IsoDate, on: IsoDate): number {
  const t = parseIsoDate(on);
  return reduceNumber(personalMonth(dob, on) + reduceNumber(t.day));
}

/** Universal day number of a calendar date (no birth data involved). */
export function universalDay(on: IsoDate): number {
  const t = parseIsoDate(on);
  return reduceNumber(
    reduceNumber(sumDigits(t.year)) + reduceNumber(t.month) + reduceNumber(t.day),
  );
}

export function numerologyChart(dob: IsoDate, fullName: string): NumerologyChart {
  return {
    lifePath: lifePath(dob),
    expression: expression(fullName),
    soulUrge: soulUrge(fullName),
    personality: personality(fullName),
    maturity: maturity(dob, fullName),
  };
}
