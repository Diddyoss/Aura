import { IsoDate, UserChart } from "./types";
import { expression, personalYear, personality, soulUrge } from "./numerology";
import { scoreFromDobs } from "./compatibility";
import { bestDatesFor, dayEnergy } from "./favorableDates";
import { matchBrands } from "./brandEnergy";
import { cardById } from "./tarot";
import { ARCHETYPE_TAGLINES, PERSONAL_DAY_MEANINGS, REASON_COPY } from "./copy";

export type InputKind = "date" | "month" | "year" | "name";

export interface CalcResult {
  numeral: string; // large gold display value
  caption: string; // small label under/next to the numeral
  lines: { label: string; value: string }[];
  note: string; // local (non-AI) interpretation
  aiPayload: Record<string, unknown>; // computed data handed to the AI route
}

export interface CalcDef {
  slug: string;
  name: string;
  tagline: string;
  input: { kind: InputKind; label: string };
  compute: (chart: UserChart, input: string) => CalcResult;
}

const PERSONAL_YEAR_MEANINGS: Record<number, string> = {
  1: "a year of new beginnings — plant, initiate, lead",
  2: "a year of patience and partnership — let things develop",
  3: "a year of expression and visibility — create and be seen",
  4: "a year of foundations — build slowly and well",
  5: "a year of change and movement — stay flexible",
  6: "a year of home, duty and love — invest in people",
  7: "a year of reflection — study, refine, retreat",
  8: "a year of harvest — money, power and results",
  9: "a year of completion — finish, release, prepare",
  11: "an illuminated year — intuition runs unusually strong",
  22: "a master-builder year — ambitious plans can become real",
  33: "a year of service and deep care",
};

function fmtDays(days: { date: IsoDate }[]): string {
  if (days.length === 0) return "none this month";
  return days.map((d) => String(Number(d.date.slice(8)))).join(" · ");
}

export const CALCULATORS: CalcDef[] = [
  {
    slug: "love",
    name: "Love",
    tagline: "How your energies meet",
    input: { kind: "date", label: "Their date of birth" },
    compute: (chart, input) => {
      const s = scoreFromDobs(chart.dob, input);
      return {
        numeral: String(s.overall),
        caption: "overall resonance",
        lines: [
          { label: "Numerology", value: `${s.numerology.score}` },
          { label: "Western", value: `${s.western.score}` },
          { label: "Chinese", value: `${s.chinese.score}` },
          { label: "Tarot", value: `${s.tarot.score}` },
        ],
        note: REASON_COPY[s.numerology.reasonKey] ?? "",
        aiPayload: { type: "love", score: s, yourDob: chart.dob, theirDob: input },
      };
    },
  },
  {
    slug: "career",
    name: "Career",
    tagline: "Your professional season",
    input: { kind: "year", label: "Which year?" },
    compute: (chart, input) => {
      const py = personalYear(chart.dob, `${input}-06-15`);
      return {
        numeral: String(py),
        caption: `personal year ${input}`,
        lines: [
          { label: "Expression number", value: String(chart.numerology.expression) },
          { label: "Life path", value: String(chart.numerology.lifePath) },
        ],
        note: `For you, ${input} is ${PERSONAL_YEAR_MEANINGS[py] ?? "a year to navigate on feel"} — steer your work accordingly.`,
        aiPayload: { type: "career", personalYear: py, year: input, numerology: chart.numerology },
      };
    },
  },
  {
    slug: "money",
    name: "Money",
    tagline: "Days when fortune leans in",
    input: { kind: "month", label: "Which month?" },
    compute: (chart, input) => {
      const [y, m] = input.split("-").map(Number);
      const days = bestDatesFor(chart.dob, y, m, "money");
      return {
        numeral: String(days.length),
        caption: "favorable money days",
        lines: [{ label: "Dates", value: fmtDays(days) }],
        note:
          days.length > 0
            ? "Schedule negotiations, asks and big purchases on these days."
            : "A quiet money month — consolidate rather than push.",
        aiPayload: { type: "money", month: input, favorableDays: days.map((d) => d.date) },
      };
    },
  },
  {
    slug: "health",
    name: "Health",
    tagline: "Today's energy budget",
    input: { kind: "date", label: "Which day?" },
    compute: (chart, input) => {
      const e = dayEnergy(chart.dob, input);
      return {
        numeral: String(e.personalDay),
        caption: `personal day · ${e.rating}`,
        lines: [{ label: "Best used for", value: e.activities.join(", ") }],
        note: PERSONAL_DAY_MEANINGS[e.personalDay] ?? "",
        aiPayload: { type: "health", energy: e },
      };
    },
  },
  {
    slug: "travel-dates",
    name: "Travel Dates",
    tagline: "When the road opens",
    input: { kind: "month", label: "Which month?" },
    compute: (chart, input) => {
      const [y, m] = input.split("-").map(Number);
      const days = bestDatesFor(chart.dob, y, m, "travel");
      return {
        numeral: String(days.length),
        caption: "favorable travel days",
        lines: [{ label: "Dates", value: fmtDays(days) }],
        note:
          days.length > 0
            ? "Book departures on these days for smoother journeys."
            : "No standout travel days — go anyway, just pack patience.",
        aiPayload: { type: "travel", month: input, favorableDays: days.map((d) => d.date) },
      };
    },
  },
  {
    slug: "name-analysis",
    name: "Name Analysis",
    tagline: "What any name carries",
    input: { kind: "name", label: "A name to read" },
    compute: (_chart, input) => {
      const exp = expression(input);
      return {
        numeral: String(exp),
        caption: "expression number",
        lines: [
          { label: "Soul urge (vowels)", value: String(soulUrge(input)) },
          { label: "Personality (consonants)", value: String(personality(input)) },
        ],
        note: "The expression is the name's outer promise; the soul urge is what it privately wants.",
        aiPayload: {
          type: "name",
          name: input,
          expression: exp,
          soulUrge: soulUrge(input),
          personality: personality(input),
        },
      };
    },
  },
  {
    slug: "lucky-numbers",
    name: "Lucky Numbers",
    tagline: "Numbers tuned to your chart",
    input: { kind: "date", label: "For which day?" },
    compute: (chart, input) => {
      const e = dayEnergy(chart.dob, input);
      const set = Array.from(
        new Set([
          chart.numerology.lifePath,
          chart.numerology.expression,
          e.personalDay,
          ...chart.birthCards.map((id) => cardById(id).number),
        ]),
      ).filter((n) => n > 0);
      return {
        numeral: String(set[0]),
        caption: "lead number",
        lines: [{ label: "Full set", value: set.join(" · ") }],
        note: "Drawn from your life path, expression, birth cards and the day's rhythm.",
        aiPayload: { type: "lucky", numbers: set, date: input },
      };
    },
  },
  {
    slug: "personal-year",
    name: "Personal Year",
    tagline: "The chapter you're in",
    input: { kind: "year", label: "Which year?" },
    compute: (chart, input) => {
      const py = personalYear(chart.dob, `${input}-06-15`);
      return {
        numeral: String(py),
        caption: `personal year ${input}`,
        lines: [
          { label: "Theme", value: PERSONAL_YEAR_MEANINGS[py]?.split(" — ")[0] ?? "" },
        ],
        note: `${input} is ${PERSONAL_YEAR_MEANINGS[py] ?? ""}.`,
        aiPayload: { type: "personalYear", personalYear: py, year: input },
      };
    },
  },
  {
    slug: "brand-energy",
    name: "Brand Energy",
    tagline: "Brands that match your archetype",
    input: { kind: "date", label: "Date of birth" },
    compute: (_chart, input) => {
      const r = matchBrands(input);
      return {
        numeral: r.primary,
        caption: ARCHETYPE_TAGLINES[r.primary] ?? "",
        lines: [
          { label: "Secondary", value: `${r.secondary} — ${ARCHETYPE_TAGLINES[r.secondary]}` },
          { label: "Brands", value: r.brands.map((b) => b.name).join(" · ") },
        ],
        note: `Life path ${r.lifePath} with a ${r.element} sun places you in ${r.primary} territory.`,
        aiPayload: {
          type: "brand",
          primary: r.primary,
          secondary: r.secondary,
          lifePath: r.lifePath,
          element: r.element,
          brands: r.brands.map((b) => b.name),
        },
      };
    },
  },
];

export function calcBySlug(slug: string): CalcDef | undefined {
  return CALCULATORS.find((c) => c.slug === slug);
}
