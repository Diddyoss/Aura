import brandsJson from "./data/brands.json";
import { Element, IsoDate } from "./types";
import { baseDigit, lifePath } from "./numerology";
import { sunSign } from "./westernZodiac";

export type Archetype =
  | "Innocent"
  | "Everyman"
  | "Hero"
  | "Caregiver"
  | "Explorer"
  | "Outlaw"
  | "Lover"
  | "Creator"
  | "Jester"
  | "Sage"
  | "Magician"
  | "Ruler";

export interface Brand {
  name: string;
  archetype: Archetype;
  element: Element;
  numbers: number[];
}

export const BRANDS = brandsJson as Brand[];

/**
 * Primary archetype from the life path number. Master numbers map first
 * (11 Magician, 22 Creator, 33 Caregiver), then the base digits.
 */
const LIFE_PATH_ARCHETYPE: Record<number, Archetype> = {
  11: "Magician",
  22: "Creator",
  33: "Caregiver",
  1: "Hero",
  2: "Caregiver",
  3: "Jester",
  4: "Everyman",
  5: "Explorer",
  6: "Lover",
  7: "Sage",
  8: "Ruler",
  9: "Innocent",
};

/** Secondary archetype from the western element — adds the shadow flavor. */
const ELEMENT_ARCHETYPE: Record<Element, Archetype> = {
  fire: "Outlaw",
  earth: "Everyman",
  air: "Creator",
  water: "Lover",
};

export interface BrandEnergy {
  primary: Archetype;
  secondary: Archetype;
  lifePath: number;
  element: Element;
  brands: Brand[];
}

export function archetypesFor(lp: number, element: Element): { primary: Archetype; secondary: Archetype } {
  const primary = LIFE_PATH_ARCHETYPE[lp] ?? LIFE_PATH_ARCHETYPE[baseDigit(lp)];
  let secondary = ELEMENT_ARCHETYPE[element];
  if (secondary === primary) {
    // Fall back to the base-digit's neighbor so the pair is always distinct.
    secondary = LIFE_PATH_ARCHETYPE[(baseDigit(lp) % 9) + 1];
  }
  return { primary, secondary };
}

/** Rank brands: primary archetype 3pts, secondary 1.5, element +1, number +1. */
export function matchBrands(dob: IsoDate, limit = 8): BrandEnergy {
  const lp = lifePath(dob);
  const element = sunSign(dob).element;
  const { primary, secondary } = archetypesFor(lp, element);
  const base = baseDigit(lp);

  const scored = BRANDS.map((brand) => {
    let s = 0;
    if (brand.archetype === primary) s += 3;
    else if (brand.archetype === secondary) s += 1.5;
    if (brand.element === element) s += 1;
    if (brand.numbers.includes(lp) || brand.numbers.includes(base)) s += 1;
    return { brand, s };
  })
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s || a.brand.name.localeCompare(b.brand.name))
    .slice(0, limit)
    .map((x) => x.brand);

  return { primary, secondary, lifePath: lp, element, brands: scored };
}
