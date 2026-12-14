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

export const RECENT_ROTATION_LIMIT = 6;

type RecentArticle = { continent: string; publishedAt: string };

const legacyCoverage: Record<string, readonly Continent[]> = {
  Africa: ["Africa"],
  Europe: ["Europe"],
  "Asia-Pacific": ["Asia", "Oceania"],
  "Middle East": ["Asia"],
  Americas: ["North America", "South America"],
};

export function selectBalancedFocus(recentArticles: readonly RecentArticle[]) {
  const stats = CONTINENTS.map((continent) => ({ continent, count: 0, lastPublishedAt: 0 }));

  for (const article of recentArticles) {
    const exactContinent = CONTINENTS.find((continent) => continent === article.continent);
    const covered = exactContinent ? [exactContinent] : (legacyCoverage[article.continent] ?? []);
    const publishedAt = Date.parse(article.publishedAt) || 0;

    for (const stat of stats) {
      if (covered.includes(stat.continent)) {
        stat.count += 1;
        stat.lastPublishedAt = Math.max(stat.lastPublishedAt, publishedAt);
      }
    }
  }

  let best = stats[0];
  if (!best) throw new Error("No continents configured");

  for (const candidate of stats.slice(1)) {
    if (
      candidate.count < best.count ||
      (candidate.count === best.count && candidate.lastPublishedAt < best.lastPublishedAt)
    ) {
      best = candidate;
    }
  }

  const selected = REGIONAL_FOCUSES.find((focus) => focus.continent === best.continent);
  if (!selected) throw new Error("Invalid continental rotation");
  return selected;
}
