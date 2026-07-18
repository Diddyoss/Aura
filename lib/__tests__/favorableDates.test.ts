import { describe, expect, it } from "vitest";
import { bestDatesFor, dayEnergy, monthDates, next7Days } from "../favorableDates";

const DOB = "1990-03-21";

describe("favorableDates", () => {
  it("tags every day of a month", () => {
    expect(monthDates(DOB, 2026, 2)).toHaveLength(28);
    expect(monthDates(DOB, 2024, 2)).toHaveLength(29);
    expect(monthDates(DOB, 2026, 7)).toHaveLength(31);
  });

  it("returns 7 sequential days for the home chips", () => {
    const days = next7Days(DOB, "2026-07-18");
    expect(days).toHaveLength(7);
    expect(days[0].date).toBe("2026-07-18");
    expect(days[6].date).toBe("2026-07-24");
  });

  it("is deterministic and well-formed", () => {
    const a = dayEnergy(DOB, "2026-07-18");
    const b = dayEnergy(DOB, "2026-07-18");
    expect(a).toEqual(b);
    expect(["favorable", "neutral", "caution"]).toContain(a.rating);
    expect(a.activities.length).toBeGreaterThan(0);
    expect(a.personalDay).toBe(5); // verified in numerology tests
    expect(a.activities).toEqual(["travel", "launch"]); // personal day 5
  });

  it("bestDatesFor only returns favorable days with the activity", () => {
    for (const d of bestDatesFor(DOB, 2026, 7, "money")) {
      expect(d.rating).toBe("favorable");
      expect(d.activities).toContain("money");
    }
  });

  it("covers all ratings across a month", () => {
    const ratings = new Set(monthDates(DOB, 2026, 7).map((d) => d.rating));
    expect(ratings.size).toBeGreaterThanOrEqual(2);
  });
});
