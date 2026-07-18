import { describe, expect, it } from "vitest";
import { BRANDS, archetypesFor, matchBrands } from "../brandEnergy";

describe("brands dataset", () => {
  it("has 60 brands covering all 12 archetypes", () => {
    expect(BRANDS).toHaveLength(60);
    const archetypes = new Set(BRANDS.map((b) => b.archetype));
    expect(archetypes.size).toBe(12);
  });
});

describe("archetypesFor", () => {
  it("maps life paths to archetypes", () => {
    expect(archetypesFor(1, "air").primary).toBe("Hero");
    expect(archetypesFor(7, "water").primary).toBe("Sage");
    expect(archetypesFor(11, "fire").primary).toBe("Magician");
    expect(archetypesFor(22, "earth").primary).toBe("Creator");
  });
  it("derives a distinct secondary from the element", () => {
    const r = archetypesFor(5, "fire");
    expect(r.secondary).toBe("Outlaw");
    // life path 4 (Everyman) + earth (Everyman) must not duplicate
    const dup = archetypesFor(4, "earth");
    expect(dup.primary).toBe("Everyman");
    expect(dup.secondary).not.toBe(dup.primary);
  });
});

describe("matchBrands", () => {
  it("returns ranked brands led by the primary archetype", () => {
    const r = matchBrands("1990-03-21"); // life path 7 (Sage), Aries → fire
    expect(r.primary).toBe("Sage");
    expect(r.secondary).toBe("Outlaw");
    expect(r.brands.length).toBeGreaterThan(0);
    expect(r.brands.length).toBeLessThanOrEqual(8);
    expect(r.brands[0].archetype).toBe("Sage");
  });
  it("is deterministic", () => {
    expect(matchBrands("1984-08-08")).toEqual(matchBrands("1984-08-08"));
  });
});
