import { describe, expect, it } from "vitest";
import { CARDS, birthCards, cardById, dailyCard, fnv1a } from "../tarot";

describe("tarot dataset", () => {
  it("has exactly 78 cards with sequential ids", () => {
    expect(CARDS).toHaveLength(78);
    CARDS.forEach((c, i) => expect(c.id).toBe(i));
  });
  it("has 22 majors and 14 of each suit", () => {
    expect(CARDS.filter((c) => c.arcana === "major")).toHaveLength(22);
    for (const suit of ["wands", "cups", "swords", "pentacles"]) {
      expect(CARDS.filter((c) => c.suit === suit)).toHaveLength(14);
    }
  });
  it("every card has meanings and keywords", () => {
    for (const c of CARDS) {
      expect(c.upright.length).toBeGreaterThan(10);
      expect(c.reversed.length).toBeGreaterThan(10);
      expect(c.keywords.length).toBeGreaterThanOrEqual(3);
    }
  });
});

describe("birthCards", () => {
  it("reduces digit sums above 22 and pairs with the higher octave", () => {
    // 1990-03-21 → 25 → 7 → pair [16 (Tower), 7 (Chariot)]
    expect(birthCards("1990-03-21").map((c) => c.id)).toEqual([16, 7]);
  });
  it("returns the classic 19/10/1 triple", () => {
    // 1961-01-01 digits sum to 19 → Sun / Wheel / Magician
    expect(birthCards("1961-01-01").map((c) => c.id)).toEqual([19, 10, 1]);
  });
  it("keeps a master-like 11 pair", () => {
    // 1984-08-08 digits sum to 38 → 11 → pair [11 (Justice), 2 (High Priestess)]
    expect(birthCards("1984-08-08").map((c) => c.id)).toEqual([11, 2]);
  });
  it("maps a sum of exactly 22 to The Fool", () => {
    // 2009-06-05 digits sum to 22 → [0 (Fool), 4 (Emperor)]
    expect(birthCards("2009-06-05").map((c) => c.id)).toEqual([0, 4]);
  });
});

describe("dailyCard", () => {
  it("is deterministic for the same user and day", () => {
    const a = dailyCard("user-123", "2026-07-18");
    const b = dailyCard("user-123", "2026-07-18");
    expect(a).toEqual(b);
  });
  it("changes with the date or user (for these inputs)", () => {
    const base = dailyCard("user-123", "2026-07-18");
    const otherDay = dailyCard("user-123", "2026-07-19");
    const otherUser = dailyCard("user-456", "2026-07-18");
    expect(otherDay.card.id !== base.card.id || otherDay.reversed !== base.reversed).toBe(true);
    expect(otherUser.card.id !== base.card.id || otherUser.reversed !== base.reversed).toBe(true);
  });
  it("always lands in 0..77", () => {
    for (let i = 0; i < 50; i++) {
      const { card } = dailyCard(`u${i}`, "2026-01-0" + ((i % 9) + 1));
      expect(card.id).toBeGreaterThanOrEqual(0);
      expect(card.id).toBeLessThanOrEqual(77);
    }
  });
  it("fnv1a is stable", () => {
    expect(fnv1a("abc")).toBe(fnv1a("abc"));
    expect(fnv1a("abc")).not.toBe(fnv1a("abd"));
  });
  it("cardById throws on bad ids", () => {
    expect(() => cardById(78)).toThrow();
  });
});
