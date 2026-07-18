declare module "lunar-javascript" {
  export class Solar {
    static fromYmd(year: number, month: number, day: number): Solar;
    getLunar(): Lunar;
  }
  export class Lunar {
    static fromYmd(year: number, month: number, day: number): Lunar;
    getYearGan(): string;
    getYearZhi(): string;
    getYearGanExact(): string;
    getYearZhiExact(): string;
    getYearInGanZhi(): string;
    getYear(): number;
  }
}
