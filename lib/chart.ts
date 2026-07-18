import { IsoDate, UserChart } from "./types";
import { numerologyChart } from "./numerology";
import { sunSign } from "./westernZodiac";
import { chineseSign } from "./chineseZodiac";
import { birthCards } from "./tarot";

/** Compute the full persisted chart from onboarding inputs. Pure. */
export function computeChart(name: string, dob: IsoDate, birthTime: string | null): UserChart {
  return {
    name,
    dob,
    birthTime,
    numerology: numerologyChart(dob, name),
    western: sunSign(dob),
    chinese: chineseSign(dob),
    birthCards: birthCards(dob).map((c) => c.id),
  };
}
