import { Solar } from "lunar-javascript";
import { ChineseElement, ChineseSign, IsoDate, parseIsoDate } from "./types";

/** Earthly branches (zhi) in order, mapped to animals. */
const ZHI_ANIMALS: Record<string, string> = {
  子: "Rat",
  丑: "Ox",
  寅: "Tiger",
  卯: "Rabbit",
  辰: "Dragon",
  巳: "Snake",
  午: "Horse",
  未: "Goat",
  申: "Monkey",
  酉: "Rooster",
  戌: "Dog",
  亥: "Pig",
};

/** Heavenly stems (gan) → element + polarity. Odd stems are yang, even are yin. */
const GAN_INFO: Record<string, { element: ChineseElement; yinYang: "yin" | "yang" }> = {
  甲: { element: "wood", yinYang: "yang" },
  乙: { element: "wood", yinYang: "yin" },
  丙: { element: "fire", yinYang: "yang" },
  丁: { element: "fire", yinYang: "yin" },
  戊: { element: "earth", yinYang: "yang" },
  己: { element: "earth", yinYang: "yin" },
  庚: { element: "metal", yinYang: "yang" },
  辛: { element: "metal", yinYang: "yin" },
  壬: { element: "water", yinYang: "yang" },
  癸: { element: "water", yinYang: "yin" },
};

export const ANIMALS = Object.values(ZHI_ANIMALS);

/** Element + polarity for a heavenly stem (gan). */
export function ganInfo(gan: string): { element: ChineseElement; yinYang: "yin" | "yang" } {
  const info = GAN_INFO[gan];
  if (!info) throw new Error(`Unknown heavenly stem: ${gan}`);
  return info;
}

/** Zodiac animal for an earthly branch (zhi). */
export function zhiAnimal(zhi: string): string {
  const animal = ZHI_ANIMALS[zhi];
  if (!animal) throw new Error(`Unknown earthly branch: ${zhi}`);
  return animal;
}

/**
 * Chinese zodiac sign for a solar (Gregorian) birth date, using lunar new year
 * boundaries — lunar-javascript's non-"Exact" year getters roll over at the
 * lunar new year, which is what folk zodiac assignment uses. The 60-year
 * sexagenary cycle is the gan/zhi pair itself.
 */
export function chineseSign(dob: IsoDate): ChineseSign {
  const { year, month, day } = parseIsoDate(dob);
  const lunar = Solar.fromYmd(year, month, day).getLunar();
  const gan = lunar.getYearGan();
  const zhi = lunar.getYearZhi();
  const animal = ZHI_ANIMALS[zhi];
  const info = GAN_INFO[gan];
  if (!animal || !info) throw new Error(`Unexpected ganzhi ${gan}${zhi} for ${dob}`);
  return { animal, element: info.element, yinYang: info.yinYang };
}
