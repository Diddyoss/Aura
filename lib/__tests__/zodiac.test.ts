import { describe, expect, it } from "vitest";
import { sunSign } from "../westernZodiac";
import { chineseSign } from "../chineseZodiac";

describe("westernZodiac", () => {
  it("assigns signs on boundaries", () => {
    expect(sunSign("1990-03-21").sign).toBe("Aries");
    expect(sunSign("1990-03-20").sign).toBe("Pisces");
    expect(sunSign("1990-04-19").sign).toBe("Aries");
    expect(sunSign("1990-04-20").sign).toBe("Taurus");
  });
  it("handles the Capricorn year wrap", () => {
    expect(sunSign("2000-01-01").sign).toBe("Capricorn");
    expect(sunSign("1999-12-25").sign).toBe("Capricorn");
    expect(sunSign("2000-01-20").sign).toBe("Aquarius");
  });
  it("carries element, modality, ruling planet", () => {
    const leo = sunSign("1985-08-10");
    expect(leo).toMatchObject({ sign: "Leo", element: "fire", modality: "fixed", rulingPlanet: "Sun" });
    const virgo = sunSign("1985-09-10");
    expect(virgo).toMatchObject({ sign: "Virgo", element: "earth", modality: "mutable", rulingPlanet: "Mercury" });
  });
  it("computes decans including the year wrap", () => {
    expect(sunSign("1990-03-21").decan).toBe(1); // day 0 of Aries
    expect(sunSign("1990-04-02").decan).toBe(2);
    expect(sunSign("1990-04-15").decan).toBe(3);
    expect(sunSign("2000-01-01").decan).toBe(2); // 10 days after Dec 22
    expect(sunSign("1985-08-22").decan).toBe(3); // last day of Leo clamps to 3
  });
});

describe("chineseZodiac (lunar new year boundaries)", () => {
  it("uses the lunar year, not the calendar year", () => {
    // Lunar new year 2000 fell on Feb 5 — Jan 1 2000 is still year 己卯 (Earth Rabbit)
    expect(chineseSign("2000-01-01")).toEqual({ animal: "Rabbit", element: "earth", yinYang: "yin" });
    // After the boundary: 庚辰 (Metal Dragon)
    expect(chineseSign("2000-03-01")).toEqual({ animal: "Dragon", element: "metal", yinYang: "yang" });
  });
  it("handles a mid-year date and a pre-new-year January", () => {
    // 1990 is 庚午 (Metal Horse)
    expect(chineseSign("1990-06-15")).toEqual({ animal: "Horse", element: "metal", yinYang: "yang" });
    // Jan 20 1990 precedes the Jan 27 lunar new year → 己巳 (Earth Snake)
    expect(chineseSign("1990-01-20")).toEqual({ animal: "Snake", element: "earth", yinYang: "yin" });
  });
  it("covers the 60-year sexagenary anchor 1984 = Wood Rat (yang)", () => {
    expect(chineseSign("1984-06-01")).toEqual({ animal: "Rat", element: "wood", yinYang: "yang" });
  });
});
