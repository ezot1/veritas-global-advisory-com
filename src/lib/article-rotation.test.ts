import { describe, expect, it } from "vitest";
import { ARTICLE_INTERVAL_MS, CONTINENTS, LEAD_STYLES, describeSchedule, lastRotationContinent, leadStyleFor, selectNextFocus } from "./article-rotation";

const row = (continent: string, commissioned = false) => ({ continent, commissioned });

describe("circular continental rotation", () => {
  it("uses the fixed order Africa, Europe, Asia, North America, South America, Oceania", () => {
    expect(CONTINENTS).toEqual(["Africa", "Europe", "Asia", "North America", "South America", "Oceania"]);
  });

  it("starts with Africa when nothing has been published", () => {
    expect(selectNextFocus([]).continent).toBe("Africa");
  });

  it("moves to the continent after the last published automatic briefing", () => {
    const expected: Record<string, string> = {
      Africa: "Europe", Europe: "Asia", Asia: "North America", "North America": "South America", "South America": "Oceania",
    };
    for (const [last, next] of Object.entries(expected)) {
      expect(selectNextFocus([row(last), row("Oceania")]).continent).toBe(next);
    }
  });

  it("wraps from Oceania back to Africa", () => {
    expect(selectNextFocus([row("Oceania"), row("South America")]).continent).toBe("Africa");
  });

  it("repeats the full cycle in order over twelve successful publications", () => {
    const history: Array<{ continent: string; commissioned: boolean }> = [];
    const published: string[] = [];
    for (let i = 0; i < 12; i += 1) {
      const next = selectNextFocus(history).continent;
      published.push(next);
      history.unshift(row(next));
    }
    expect(published).toEqual([...CONTINENTS, ...CONTINENTS]);
  });

  it("does not advance when no new briefing was published", () => {
    const history = [row("Europe"), row("Africa")];
    expect(selectNextFocus(history).continent).toBe("Asia");
    expect(selectNextFocus(history).continent).toBe("Asia");
  });

  it("ignores commissioned briefings so they neither take nor skip a turn", () => {
    expect(selectNextFocus([row("South America", true), row("Africa")]).continent).toBe("Europe");
    expect(lastRotationContinent([row("Oceania", true), row("Asia")])).toBe("Asia");
  });

  it("looks past older rows that use combined region names", () => {
    expect(selectNextFocus([row("Asia-Pacific"), row("Americas"), row("Europe")]).continent).toBe("Asia");
    expect(selectNextFocus([row("Middle East")]).continent).toBe("Africa");
  });

  it("pairs each continent with its public region and category", () => {
    expect(selectNextFocus([row("Asia")])).toMatchObject({ continent: "North America", region: "Americas", tag: "Americas Briefing" });
    expect(selectNextFocus([row("South America")])).toMatchObject({ continent: "Oceania", region: "Asia-Pacific" });
  });
});

describe("schedule description", () => {
  const last = "2026-11-19T09:55:23.000Z";
  const state = { lastRunAt: last, pausedReason: null, leaseActive: false };
  const history = [row("Africa")];

  it("is not due one second before fourteen full days", () => {
    const now = new Date(Date.parse(last) + ARTICLE_INTERVAL_MS - 1000);
    expect(describeSchedule(state, history, now)).toMatchObject({ status: "waiting", nextDueAt: "2026-12-03T09:55:23.000Z", nextContinent: "Europe", lastContinent: "Africa" });
  });

  it("is due at exactly fourteen full days", () => {
    const now = new Date(Date.parse(last) + ARTICLE_INTERVAL_MS);
    expect(describeSchedule(state, history, now).status).toBe("due");
  });

  it("reports a pause ahead of the due date and keeps the same next continent", () => {
    const now = new Date(Date.parse(last) + ARTICLE_INTERVAL_MS * 2);
    expect(describeSchedule({ ...state, pausedReason: "Needs review" }, history, now)).toMatchObject({ status: "paused", nextContinent: "Europe" });
  });

  it("reports a run in progress while a lease is held", () => {
    expect(describeSchedule({ ...state, leaseActive: true }, history, new Date(last)).status).toBe("running");
  });

  it("is due immediately when nothing has ever been published", () => {
    expect(describeSchedule({ lastRunAt: null, pausedReason: null, leaseActive: false }, [], new Date(last))).toMatchObject({ status: "due", nextDueAt: null, nextContinent: "Africa", lastContinent: null });
  });
});

describe("lead variety", () => {
  it("cycles through every opening approach", () => {
    const styles = LEAD_STYLES.map((_, index) => leadStyleFor(index));
    expect(new Set(styles).size).toBe(LEAD_STYLES.length);
    expect(leadStyleFor(LEAD_STYLES.length)).toBe(leadStyleFor(0));
  });
});

describe("display helpers", () => {
  it("drops a repeated firm name from titles and summaries without touching other text", async () => {
    const { displayTitle, displaySummary } = await import("./region-plate");
    expect(displayTitle("Veritas Global Advisory | Can Lobito Deliver?")).toBe("Can Lobito Deliver?");
    expect(displayTitle("Veritas Global Advisory: Can EU Gas Storage Hedge?")).toBe("Can EU Gas Storage Hedge?");
    expect(displayTitle("The Lithium Test")).toBe("The Lithium Test");
    expect(displaySummary("Veritas Global Advisory | December 21, 2026. North America should act.")).toBe("North America should act.");
    expect(displaySummary("Veritas Global Advisory advises clients.")).toBe("Veritas Global Advisory advises clients.");
  });
});
