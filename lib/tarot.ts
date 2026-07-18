import cardsJson from "./data/tarot.json";
import { IsoDate, TarotCard, parseIsoDate } from "./types";
import { sumDigits } from "./numerology";

export const CARDS = cardsJson as TarotCard[];

export function cardById(id: number): TarotCard {
  const card = CARDS[id];
  if (!card || card.id !== id) throw new Error(`No tarot card with id ${id}`);
  return card;
}

/**
 * Birth cards: sum every digit of the DOB (MM + DD + YYYY digits). If the sum
 * exceeds 22, sum its digits again. The result maps to a major arcana card
 * (22 → The Fool, id 0), and each further digit-sum in the chain adds the
 * paired card(s). E.g. 1990-03-21 → 25 → 7 gives The Chariot alone's chain;
 * a sum of 19 yields the classic 19/10/1 triple (Sun / Wheel / Magician).
 */
export function birthCards(dob: IsoDate): TarotCard[] {
  const { year, month, day } = parseIsoDate(dob);
  let n = sumDigits(month) + sumDigits(day) + sumDigits(year);
  while (n > 22) n = sumDigits(n);

  const chain: number[] = [];
  let cur = n;
  while (true) {
    chain.push(cur === 22 ? 0 : cur); // 22 → The Fool (id 0)
    if (cur <= 9) break;
    cur = sumDigits(cur);
  }
  // A sum that lands directly on a single digit is paired with its higher
  // octave: the first double-digit major arcana that reduces to it (1↔10,
  // 2↔11 … 9↔18), so every chart gets at least a two-card pair.
  if (chain.length === 1) {
    chain.unshift(chain[0] + 9);
  }
  return chain.map(cardById);
}

/** 32-bit FNV-1a hash — deterministic across platforms. */
export function fnv1a(str: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

export interface DailyCard {
  card: TarotCard;
  reversed: boolean;
}

/**
 * Deterministic daily card: the same user gets the same card (and orientation)
 * for the whole calendar day, with no storage required.
 */
export function dailyCard(userId: string, date: IsoDate): DailyCard {
  parseIsoDate(date); // validate format
  const hash = fnv1a(`${userId}:${date}`);
  return {
    card: cardById(hash % 78),
    reversed: ((hash >>> 7) & 1) === 1,
  };
}
