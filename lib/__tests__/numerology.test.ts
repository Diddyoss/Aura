import { describe, expect, it } from "vitest";
import {
  baseDigit,
  expression,
  letterValue,
  lifePath,
  maturity,
  personalDay,
  personalMonth,
  personalYear,
  personality,
  reduceNumber,
  soulUrge,
  universalDay,
} from "../numerology";

describe("reduceNumber", () => {
  it("reduces to a single digit", () => {
    expect(reduceNumber(25)).toBe(7);
    expect(reduceNumber(48)).toBe(3);
  });
  it("preserves master numbers 11/22/33", () => {
    expect(reduceNumber(11)).toBe(11);
    expect(reduceNumber(22)).toBe(22);
    expect(reduceNumber(33)).toBe(33);
    expect(reduceNumber(29)).toBe(11); // 29 → 11, stops at master
  });
  it("does not treat 44 as a master", () => {
    expect(reduceNumber(44)).toBe(8);
  });
  it("baseDigit collapses masters", () => {
    expect(baseDigit(11)).toBe(2);
    expect(baseDigit(22)).toBe(4);
    expect(baseDigit(33)).toBe(6);
    expect(baseDigit(7)).toBe(7);
  });
});

describe("letterValue (Pythagorean)", () => {
  it("maps the three rows", () => {
    expect(letterValue("A")).toBe(1);
    expect(letterValue("I")).toBe(9);
    expect(letterValue("J")).toBe(1);
    expect(letterValue("R")).toBe(9);
    expect(letterValue("S")).toBe(1);
    expect(letterValue("Z")).toBe(8);
  });
  it("ignores non-letters", () => {
    expect(letterValue("-")).toBe(0);
  });
});

describe("lifePath", () => {
  it("computes known values", () => {
    // 3 + (21→3) + (1990→19→10→1) = 7
    expect(lifePath("1990-03-21")).toBe(7);
  });
  it("keeps master numbers arising from component sums", () => {
    // 11 (master month) + 9 + (2000→2) = 22
    expect(lifePath("2000-11-09")).toBe(22);
    // 5 + 3 + (2001→3) = 11
    expect(lifePath("2001-05-03")).toBe(11);
  });
  it("rejects malformed dates", () => {
    expect(() => lifePath("21-03-1990")).toThrow();
    expect(() => lifePath("1990-13-01")).toThrow();
  });
});

describe("name numbers", () => {
  it("expression sums all letters", () => {
    // JOHN SMITH = 20 + 24 = 44 → 8 (44 is not a master here)
    expect(expression("John Smith")).toBe(8);
  });
  it("soulUrge sums vowels", () => {
    // O(6) + I(9) = 15 → 6
    expect(soulUrge("John Smith")).toBe(6);
  });
  it("personality sums consonants and can be a master", () => {
    // J1 H8 N5 S1 M4 T2 H8 = 29 → 11
    expect(personality("John Smith")).toBe(11);
  });
  it("treats Y as a vowel when not adjacent to a vowel", () => {
    // LYNN: Y(7) is the only vowel
    expect(soulUrge("Lynn")).toBe(7);
    // YOLANDA: Y precedes O, so Y acts as consonant
    // vowels O(6)+A(1)+A(1) = 8
    expect(soulUrge("Yolanda")).toBe(8);
  });
  it("maturity = lifePath + expression reduced", () => {
    // 7 + 8 = 15 → 6
    expect(maturity("1990-03-21", "John Smith")).toBe(6);
  });
});

describe("personal cycles", () => {
  it("computes year/month/day deterministically", () => {
    // PY: 3 + 3 + (2026→10→1) = 7; PM: 7 + 7 = 14 → 5; PD: 5 + (18→9) = 14 → 5
    expect(personalYear("1990-03-21", "2026-07-18")).toBe(7);
    expect(personalMonth("1990-03-21", "2026-07-18")).toBe(5);
    expect(personalDay("1990-03-21", "2026-07-18")).toBe(5);
  });
  it("universalDay ignores birth data", () => {
    // (2026→1) + 7 + (18→9) = 17 → 8
    expect(universalDay("2026-07-18")).toBe(8);
  });
});
