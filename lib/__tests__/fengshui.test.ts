import { describe, expect, it } from "vitest";
import { fourPillars, kuaNumber, kuaProfile } from "../fengshui";

describe("kuaNumber", () => {
  it("computes yang and yin kua from the lunar year", () => {
    // 1990 → digit sum 1: yang 11-1=10→1, yin 4+1=5→8 (remapped)
    expect(kuaNumber(1990, "yang")).toBe(1);
    expect(kuaNumber(1990, "yin")).toBe(8);
    // 2000 → digit sum 2: yang 9, yin 6
    expect(kuaNumber(2000, "yang")).toBe(9);
    expect(kuaNumber(2000, "yin")).toBe(6);
  });
  it("remaps kua 5 (no centre trigram) to 2 for yang and 8 for yin", () => {
    // 1977 → digit sum 6 → yang 11-6=5 → 2
    expect(kuaNumber(1977, "yang")).toBe(2);
    // 1963 → digit sum 1 → yin 4+1=5 → 8
    expect(kuaNumber(1963, "yin")).toBe(8);
  });
});

describe("kuaProfile (lunar new year boundaries)", () => {
  it("uses the lunar year, matching the zodiac boundary", () => {
    // Jan 26 1990 precedes the Jan 27 lunar new year → lunar 1989 → yang kua 2
    expect(kuaProfile("1990-01-26", "yang").kua).toBe(2);
    expect(kuaProfile("1990-01-27", "yang").kua).toBe(1);
  });
  it("carries trigram, element, group and the Eight Mansions directions", () => {
    const p = kuaProfile("1990-06-15", "yang"); // kua 1 = Kan
    expect(p).toMatchObject({ trigram: "Kan", element: "water", group: "east" });
    expect(p.auspicious).toEqual(["SE", "E", "S", "N"]);
    expect([...p.inauspicious].sort()).toEqual(["NE", "NW", "SW", "W"].sort());
    expect([...p.auspicious, ...p.inauspicious]).toHaveLength(8);
  });
  it("assigns west-group profiles", () => {
    const p = kuaProfile("1990-06-15", "yin"); // kua 8 = Gen
    expect(p).toMatchObject({ trigram: "Gen", element: "earth", group: "west" });
    expect(p.auspicious).toEqual(["SW", "NW", "W", "NE"]);
  });
});

describe("fourPillars", () => {
  it("computes year, month, day and hour pillars with a birth time", () => {
    const p = fourPillars("1990-06-15", "14:30");
    expect(p.year).toEqual({ ganZhi: "庚午", element: "metal", yinYang: "yang", animal: "Horse" });
    expect(p.month.ganZhi).toBe("壬午");
    expect(p.day).toEqual({ ganZhi: "辛亥", element: "metal", yinYang: "yin", animal: "Pig" });
    expect(p.hour?.ganZhi).toBe("乙未");
    expect(p.hour?.animal).toBe("Goat");
  });
  it("omits the hour pillar without a birth time", () => {
    const p = fourPillars("1985-03-03", null);
    expect(p.hour).toBeNull();
    expect(p.year.ganZhi).toBe("乙丑");
    expect(p.day.ganZhi).toBe("辛丑");
  });
});
