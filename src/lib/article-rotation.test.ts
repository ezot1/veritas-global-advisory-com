import { describe, expect, it } from "vitest";
import { CONTINENTS, RECENT_ROTATION_LIMIT, selectBalancedFocus } from "./article-rotation";

const article = (continent: string, publishedAt = "2026-12-01T00:00:00Z") => ({ continent, publishedAt });

describe("continental article rotation", () => {
  it("balances all six inhabited continents over a six-article recent window", () => {
    expect(CONTINENTS).toEqual(["Africa", "Europe", "Asia", "North America", "South America", "Oceania"]);
    expect(RECENT_ROTATION_LIMIT).toBe(6);
  });

  it("selects the continent with the fewest recent articles", () => {
    const recent = [
      article("Africa", "2026-12-14T00:00:00Z"),
      article("Africa", "2026-12-01T00:00:00Z"),
      article("Europe"),
      article("Asia"),
      article("North America"),
      article("South America"),
    ];
    expect(selectBalancedFocus(recent).continent).toBe("Oceania");
  });

  it("breaks equal counts in favour of the least recently covered continent", () => {
    const recent = [
      article("Africa", "2026-12-14T00:00:00Z"),
      article("Europe", "2026-11-30T00:00:00Z"),
      article("Asia", "2026-11-16T00:00:00Z"),
      article("North America", "2026-11-02T00:00:00Z"),
      article("South America", "2026-10-19T00:00:00Z"),
      article("Oceania", "2026-10-05T00:00:00Z"),
    ];
    expect(selectBalancedFocus(recent).continent).toBe("Oceania");
  });

  it("counts legacy Americas briefings toward both American continents", () => {
    expect(selectBalancedFocus([article("Americas")]).continent).toBe("Africa");
  });
});
