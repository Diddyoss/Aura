import { describe, expect, it } from "vitest";
import { CompatProfile, compatProfile, score, scoreFromDobs } from "../compatibility";

const make = (over: Partial<CompatProfile>): CompatProfile => ({
  lifePath: 1,
  sign: "Aries",
  element: "fire",
  modality: "cardinal",
  animal: "Rat",
  birthCardId: 1,
  ...over,
});

describe("compatibility score", () => {
  it("is symmetric", () => {
    const dobs: [string, string][] = [
      ["1990-03-21", "1992-11-02"],
      ["1984-08-08", "2001-05-03"],
      ["1975-01-30", "1975-07-04"],
      ["2000-11-09", "1961-01-01"],
    ];
    for (const [a, b] of dobs) {
      expect(scoreFromDobs(a, b)).toEqual(scoreFromDobs(b, a));
    }
  });

  it("keeps every subscore and overall in 0..100", () => {
    const a = compatProfile("1990-03-21");
    const b = compatProfile("1999-12-25");
    const s = score(a, b);
    for (const v of [s.overall, s.numerology.score, s.western.score, s.chinese.score, s.tarot.score]) {
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(100);
    }
  });

  it("rewards six-harmony chinese pairs and punishes clashes", () => {
    const rat = make({ animal: "Rat" });
    const ox = make({ animal: "Ox" });
    const horse = make({ animal: "Horse" });
    expect(score(rat, ox).chinese).toEqual({ score: 92, reasonKey: "chinese.secretFriends" });
    expect(score(rat, horse).chinese).toEqual({ score: 38, reasonKey: "chinese.clash" });
    expect(score(rat, make({ animal: "Dragon" })).chinese.reasonKey).toBe("chinese.trine");
  });

  it("scores same-element western pairs above cross-element ones", () => {
    const leo = make({ element: "fire", modality: "fixed" });
    const aries = make({ element: "fire", modality: "cardinal" });
    const cancer = make({ element: "water", modality: "cardinal" });
    expect(score(leo, aries).western.score).toBeGreaterThan(score(leo, cancer).western.score);
    expect(score(leo, aries).western.reasonKey).toBe("western.sameElement.fire");
  });

  it("gives numerology mirror and friction their reason keys", () => {
    const one = make({ lifePath: 1 });
    expect(score(one, make({ lifePath: 1 })).numerology.reasonKey).toBe("numerology.mirror");
    expect(score(one, make({ lifePath: 4 })).numerology.reasonKey).toBe("numerology.friction");
    expect(score(one, make({ lifePath: 3 })).numerology.reasonKey).toBe("numerology.harmonious");
  });

  it("treats master life paths as their base digit plus a bonus", () => {
    const eleven = make({ lifePath: 11 }); // base 2
    const four = make({ lifePath: 4 });
    const s = score(eleven, four); // 2 & 4 are harmonious
    expect(s.numerology.reasonKey).toBe("numerology.harmonious");
    expect(s.numerology.score).toBe(87); // 84 + one master bonus
  });

  it("rewards mirror tarot pairs summing to 22", () => {
    const sun = make({ birthCardId: 19 });
    const three = make({ birthCardId: 3 });
    expect(score(sun, three).tarot.reasonKey).toBe("tarot.mirrorPair");
  });

  it("weights overall as 30/30/25/15", () => {
    const a = compatProfile("1990-03-21");
    const b = compatProfile("1992-11-02");
    const s = score(a, b);
    const expected = Math.round(
      s.numerology.score * 0.3 + s.western.score * 0.3 + s.chinese.score * 0.25 + s.tarot.score * 0.15,
    );
    expect(s.overall).toBe(expected);
  });
});
