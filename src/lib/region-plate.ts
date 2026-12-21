import { LAND_ROWS, LAND_STEP } from "@/data/land-mask";

export type PlateView = { label: string; lat: number; lon: number; radius: number };

/** Map centres and highlighted radius (degrees of arc) for each coverage area. */
export const PLATE_VIEWS: Record<string, PlateView> = {
  Africa: { label: "Africa", lat: 3, lon: 20, radius: 38 },
  Europe: { label: "Europe", lat: 52, lon: 14, radius: 24 },
  Asia: { label: "Asia", lat: 32, lon: 98, radius: 38 },
  "Asia-Pacific": { label: "Asia-Pacific", lat: 15, lon: 120, radius: 46 },
  Oceania: { label: "Oceania", lat: -22, lon: 146, radius: 30 },
  "North America": { label: "North America", lat: 42, lon: -100, radius: 34 },
  "South America": { label: "South America", lat: -17, lon: -60, radius: 32 },
  Americas: { label: "The Americas", lat: 12, lon: -80, radius: 56 },
  "Middle East": { label: "Middle East", lat: 28, lon: 47, radius: 20 },
};
const WORLD: PlateView = { label: "World", lat: 18, lon: 15, radius: 0 };

export function plateView(...keys: Array<string | undefined>): PlateView {
  for (const key of keys) {
    const view = key ? PLATE_VIEWS[key] : undefined;
    if (view) return view;
  }
  return WORLD;
}

export function formatCoordinates(view: PlateView) {
  const lat = `${Math.abs(view.lat)}\u00b0${view.lat >= 0 ? "N" : "S"}`;
  const lon = `${Math.abs(view.lon)}\u00b0${view.lon >= 0 ? "E" : "W"}`;
  return `${lat} ${lon}`;
}

const RAD = Math.PI / 180;
export const PLATE_SIZE = 400;
const R = 188;
const C = PLATE_SIZE / 2;

function project(lat: number, lon: number, view: PlateView) {
  const phi = lat * RAD;
  const phi0 = view.lat * RAD;
  const dl = (lon - view.lon) * RAD;
  const depth = Math.sin(phi0) * Math.sin(phi) + Math.cos(phi0) * Math.cos(phi) * Math.cos(dl);
  const x = C + R * Math.cos(phi) * Math.sin(dl);
  const y = C - R * (Math.cos(phi0) * Math.sin(phi) - Math.sin(phi0) * Math.cos(phi) * Math.cos(dl));
  return { x, y, depth };
}

const point = (x: number, y: number) => `${x.toFixed(1)} ${y.toFixed(1)}`;

function line(points: Array<{ x: number; y: number; depth: number }>) {
  let d = "";
  let pen = false;
  for (const p of points) {
    if (p.depth <= 0.02) { pen = false; continue; }
    d += `${pen ? "L" : "M"}${point(p.x, p.y)}`;
    pen = true;
  }
  return d;
}

export type PlateGeometry = { view: PlateView; inside: string; outside: string; graticule: string[]; ring: number; radius: number; centre: number };

const cache = new Map<string, PlateGeometry>();

/** Orthographic dot map of the visible hemisphere, as SVG path data. */
export function plateGeometry(view: PlateView): PlateGeometry {
  const key = `${view.lat},${view.lon},${view.radius}`;
  const cached = cache.get(key);
  if (cached) return cached;

  let inside = "";
  let outside = "";
  const limit = Math.cos(view.radius * RAD);
  LAND_ROWS.forEach((row, r) => {
    const lat = 90 - LAND_STEP / 2 - r * LAND_STEP;
    // Meridians converge towards the poles, so keep fewer columns there.
    const stride = Math.max(1, Math.round(1 / Math.cos(lat * RAD)));
    for (let c = 0; c < row.length * 4; c += 1) {
      const nibble = parseInt(row[c >> 2] ?? "0", 16);
      if (c % stride !== 0 || !(nibble & (8 >> (c & 3)))) continue;
      const lon = -180 + LAND_STEP / 2 + c * LAND_STEP;
      const p = project(lat, lon, view);
      if (p.depth <= 0.05) continue;
      const dot = `M${point(p.x, p.y)}h0`;
      if (view.radius > 0 && p.depth >= limit) inside += dot;
      else outside += dot;
    }
  });

  const graticule: string[] = [];
  for (let lon = -180; lon < 180; lon += 30) {
    const pts = [];
    for (let lat = -90; lat <= 90; lat += 3) pts.push(project(lat, lon, view));
    const d = line(pts);
    if (d) graticule.push(d);
  }
  for (let lat = -60; lat <= 60; lat += 30) {
    const pts = [];
    for (let lon = -180; lon <= 180; lon += 3) pts.push(project(lat, lon, view));
    const d = line(pts);
    if (d) graticule.push(d);
  }

  const geometry = { view, inside, outside, graticule, ring: R * Math.sin(view.radius * RAD), radius: R, centre: C };
  cache.set(key, geometry);
  return geometry;
}

/** Stored titles sometimes repeat the firm name; drop it for display only. */
export function displayTitle(title: string) {
  return title.replace(/^\s*Veritas Global Advisory\s*[|:\-\u2013\u2014]\s*/i, "");
}

/** Stored summaries sometimes open with the firm name and a date; drop that for display only. */
export function displaySummary(summary: string) {
  return summary.replace(/^\s*Veritas Global Advisory\s*[|:]\s*(?:[A-Z][a-z]+ \d{1,2}, \d{4}\.?\s*)?/, "");
}
