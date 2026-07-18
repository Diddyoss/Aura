import { Element, IsoDate, Modality, WesternSign, parseIsoDate } from "./types";

interface SignDef {
  sign: string;
  element: Element;
  modality: Modality;
  rulingPlanet: string;
  /** inclusive start as [month, day] */
  from: [number, number];
  /** inclusive end as [month, day] */
  to: [number, number];
}

export const SIGNS: SignDef[] = [
  { sign: "Aries", element: "fire", modality: "cardinal", rulingPlanet: "Mars", from: [3, 21], to: [4, 19] },
  { sign: "Taurus", element: "earth", modality: "fixed", rulingPlanet: "Venus", from: [4, 20], to: [5, 20] },
  { sign: "Gemini", element: "air", modality: "mutable", rulingPlanet: "Mercury", from: [5, 21], to: [6, 20] },
  { sign: "Cancer", element: "water", modality: "cardinal", rulingPlanet: "Moon", from: [6, 21], to: [7, 22] },
  { sign: "Leo", element: "fire", modality: "fixed", rulingPlanet: "Sun", from: [7, 23], to: [8, 22] },
  { sign: "Virgo", element: "earth", modality: "mutable", rulingPlanet: "Mercury", from: [8, 23], to: [9, 22] },
  { sign: "Libra", element: "air", modality: "cardinal", rulingPlanet: "Venus", from: [9, 23], to: [10, 22] },
  { sign: "Scorpio", element: "water", modality: "fixed", rulingPlanet: "Pluto", from: [10, 23], to: [11, 21] },
  { sign: "Sagittarius", element: "fire", modality: "mutable", rulingPlanet: "Jupiter", from: [11, 22], to: [12, 21] },
  { sign: "Capricorn", element: "earth", modality: "cardinal", rulingPlanet: "Saturn", from: [12, 22], to: [1, 19] },
  { sign: "Aquarius", element: "air", modality: "fixed", rulingPlanet: "Uranus", from: [1, 20], to: [2, 18] },
  { sign: "Pisces", element: "water", modality: "mutable", rulingPlanet: "Neptune", from: [2, 19], to: [3, 20] },
];

function inRange(month: number, day: number, def: SignDef): boolean {
  const [fm, fd] = def.from;
  const [tm, td] = def.to;
  if (fm <= tm) {
    return (month > fm || (month === fm && day >= fd)) && (month < tm || (month === tm && day <= td));
  }
  // wraps the year boundary (Capricorn)
  return month === fm ? day >= fd : month === tm ? day <= td : false;
}

export function sunSign(dob: IsoDate): WesternSign {
  const { year, month, day } = parseIsoDate(dob);
  const def = SIGNS.find((s) => inRange(month, day, s));
  if (!def) throw new Error(`No sign for ${dob}`);

  // Decan: thirds of the sign's span, ~10 days each from the sign's start date.
  const [fm, fd] = def.from;
  const startYear = fm > month || (fm === month && fd > day) ? year - 1 : year;
  const start = Date.UTC(startYear, fm - 1, fd);
  const current = Date.UTC(year, month - 1, day);
  const offsetDays = Math.floor((current - start) / 86_400_000);
  const decan = (Math.min(2, Math.max(0, Math.floor(offsetDays / 10))) + 1) as 1 | 2 | 3;

  return { sign: def.sign, element: def.element, modality: def.modality, rulingPlanet: def.rulingPlanet, decan };
}
