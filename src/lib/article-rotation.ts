export const CONTINENTS = [
  "Africa",
  "Europe",
  "Asia",
  "North America",
  "South America",
  "Oceania",
] as const;

export type Continent = (typeof CONTINENTS)[number];

export const REGIONAL_FOCUSES = [
  {
    continent: "Africa",
    region: "Africa",
    tag: "Africa Watch",
    focus: "African trade, critical minerals, governance, infrastructure, and regional integration",
    image: "https://images.unsplash.com/photo-1489493512598-d08130f49bea?auto=format&fit=crop&w=1600&q=80",
  },
  {
    continent: "Europe",
    region: "Europe",
    tag: "Europe & Eurasia",
    focus: "European security, industrial policy, energy resilience, and transatlantic relations",
    image: "https://images.unsplash.com/photo-1521295121783-8a321d551ad2?auto=format&fit=crop&w=1600&q=80",
  },
  {
    continent: "Asia",
    region: "Asia-Pacific",
    tag: "Asia Focus",
    focus: "Asian security, technology supply chains, trade, energy, regional diplomacy, and Middle Eastern developments",
    image: "https://images.unsplash.com/photo-1531297484001-80022131f5a1?auto=format&fit=crop&w=1600&q=80",
  },
  {
    continent: "North America",
    region: "Americas",
    tag: "Americas Briefing",
    focus: "trade, investment, democratic governance, security, and strategic competition in North America",
    image: "https://images.unsplash.com/photo-1485738422979-f5c462d49f74?auto=format&fit=crop&w=1600&q=80",
  },
  {
    continent: "South America",
    region: "Americas",
    tag: "Americas Briefing",
    focus: "trade, investment, democratic governance, energy, and regional integration in South America",
    image: "https://images.unsplash.com/photo-1483729558449-99ef09a8c325?auto=format&fit=crop&w=1600&q=80",
  },
  {
    continent: "Oceania",
    region: "Asia-Pacific",
    tag: "Asia Focus",
    focus: "Australia, New Zealand, and Pacific Island security, trade, climate resilience, and regional diplomacy",
    image: "https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?auto=format&fit=crop&w=1600&q=80",
  },
] as const;

/** Enough history to find the last automatic briefing behind commissioned ones. */
export const ROTATION_HISTORY_LIMIT = 40;
export const ARTICLE_INTERVAL_MS = 14 * 24 * 60 * 60 * 1000;

export type RotationHistoryRow = { continent: string; commissioned?: boolean | null };

/** The continent of the newest automatic briefing that names one of the six continents. */
export function lastRotationContinent(history: readonly RotationHistoryRow[]): Continent | undefined {
  for (const row of history) {
    if (row.commissioned) continue;
    const continent = CONTINENTS.find((candidate) => candidate === row.continent);
    if (continent) return continent;
  }
  return undefined;
}

/**
 * Fixed circular order: Africa, Europe, Asia, North America, South America,
 * Oceania, then Africa again. `history` is newest first and holds only
 * published briefings, so the order advances only when a briefing succeeds.
 * Commissioned briefings and older rows with combined region names are skipped.
 */
export function selectNextFocus(history: readonly RotationHistoryRow[]) {
  const last = lastRotationContinent(history);
  const index = last ? (CONTINENTS.indexOf(last) + 1) % CONTINENTS.length : 0;
  const selected = REGIONAL_FOCUSES.find((focus) => focus.continent === CONTINENTS[index]);
  if (!selected) throw new Error("Invalid continental rotation");
  return selected;
}

/** Opening approaches, cycled so consecutive briefings do not start the same way. */
export const LEAD_STYLES = [
  "a specific dated decision or event and who took it",
  "one figure, what it measures and why it moved",
  "a named place and what changed there",
  "a deadline or scheduled event that is approaching and what depends on it",
  "two official positions that do not fit together",
] as const;

export function leadStyleFor(publishedCount: number) {
  return LEAD_STYLES[Math.abs(publishedCount) % LEAD_STYLES.length] ?? LEAD_STYLES[0];
}

export type ScheduleInput = { lastRunAt: string | null; pausedReason: string | null; leaseActive: boolean };

/** What the scheduler will do next, for display. Mirrors the database gate: due once 14 full days have passed. */
export function describeSchedule(state: ScheduleInput, history: readonly RotationHistoryRow[], now: Date) {
  const last = state.lastRunAt ? Date.parse(state.lastRunAt) : NaN;
  const nextDueAt = Number.isNaN(last) ? null : new Date(last + ARTICLE_INTERVAL_MS).toISOString();
  const due = nextDueAt === null || Date.parse(nextDueAt) <= now.getTime();
  const status = state.leaseActive ? "running" : state.pausedReason ? "paused" : due ? "due" : "waiting";
  return {
    status: status as "running" | "paused" | "due" | "waiting",
    lastSuccessAt: Number.isNaN(last) ? null : new Date(last).toISOString(),
    nextDueAt,
    lastContinent: lastRotationContinent(history) ?? null,
    nextContinent: selectNextFocus(history).continent,
  };
}
