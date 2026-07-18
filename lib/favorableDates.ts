import { IsoDate, toIsoDate } from "./types";
import { personalDay, universalDay } from "./numerology";

export type Activity = "love" | "money" | "travel" | "launch" | "rest";
export type Rating = "favorable" | "neutral" | "caution";

export interface DayEnergy {
  date: IsoDate;
  personalDay: number;
  rating: Rating;
  activities: Activity[];
}

/** Which activities each personal-day number favors. */
const DAY_ACTIVITIES: Record<number, Activity[]> = {
  1: ["launch"],
  2: ["rest", "love"],
  3: ["love"],
  4: ["money"],
  5: ["travel", "launch"],
  6: ["love"],
  7: ["rest"],
  8: ["money", "launch"],
  9: ["rest", "travel"],
  11: ["love", "launch"],
  22: ["money", "launch"],
  33: ["love"],
};

/** Personal days that read as high-energy/favorable vs. low/caution. */
const FAVORABLE_DAYS = new Set([1, 3, 5, 6, 8, 11, 22, 33]);
const CAUTION_UNIVERSAL_CLASH = new Set([4, 7]); // slow universal days

function rate(personal: number, universal: number): Rating {
  if (FAVORABLE_DAYS.has(personal)) {
    // A high-energy personal day against a slow universal day cools to neutral.
    return CAUTION_UNIVERSAL_CLASH.has(universal) ? "neutral" : "favorable";
  }
  // Low-energy personal days (2, 4, 7, 9) turn cautionary when the universal
  // day pushes the opposite direction (high-output 1/5/8 days).
  if ([1, 5, 8].includes(universal)) return "caution";
  return "neutral";
}

export function dayEnergy(dob: IsoDate, date: IsoDate): DayEnergy {
  const p = personalDay(dob, date);
  const u = universalDay(date);
  return {
    date,
    personalDay: p,
    rating: rate(p, u),
    activities: DAY_ACTIVITIES[p] ?? ["rest"],
  };
}

/** Every day of a calendar month, tagged. Month is 1-12. */
export function monthDates(dob: IsoDate, year: number, month: number): DayEnergy[] {
  const days = new Date(year, month, 0).getDate();
  const out: DayEnergy[] = [];
  for (let d = 1; d <= days; d++) {
    const iso = `${year}-${String(month).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    out.push(dayEnergy(dob, iso));
  }
  return out;
}

/** The next 7 days starting from `from` (inclusive) — for the home chips. */
export function next7Days(dob: IsoDate, from: IsoDate): DayEnergy[] {
  const [y, m, d] = from.split("-").map(Number);
  const out: DayEnergy[] = [];
  for (let i = 0; i < 7; i++) {
    const dt = new Date(y, m - 1, d + i);
    out.push(dayEnergy(dob, toIsoDate(dt)));
  }
  return out;
}

/** Best dates in a month for a given activity. */
export function bestDatesFor(dob: IsoDate, year: number, month: number, activity: Activity): DayEnergy[] {
  return monthDates(dob, year, month).filter(
    (d) => d.rating === "favorable" && d.activities.includes(activity),
  );
}
