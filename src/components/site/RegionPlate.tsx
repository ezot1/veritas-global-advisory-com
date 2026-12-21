import { PLATE_SIZE, formatCoordinates, plateGeometry, plateView } from "@/lib/region-plate";

/**
 * Bespoke map plate: a dotted orthographic projection centred on the region a
 * briefing covers. Purely decorative, so the figure carries a text caption.
 */
export function RegionPlate({
  region,
  continent,
  caption = true,
  className = "",
}: {
  region?: string | undefined;
  continent?: string | undefined;
  caption?: boolean;
  className?: string;
}) {
  const view = plateView(continent, region);
  const g = plateGeometry(view);
  return (
    <figure className={`plate ${className}`}>
      <svg viewBox={`0 0 ${PLATE_SIZE} ${PLATE_SIZE}`} role="img" aria-label={`Map of ${view.label}`} className="block h-auto w-full">
        <circle cx={g.centre} cy={g.centre} r={g.radius} className="plate-disc" />
        <g className="plate-graticule">
          {g.graticule.map((d, index) => (
            <path key={index} d={d} pathLength={1} style={{ animationDelay: `${index * 45}ms` }} />
          ))}
        </g>
        <path d={g.outside} className="plate-land-far" />
        <path d={g.inside || g.outside} className="plate-land" />
        {g.ring > 0 && (
          <g className="plate-ring">
            <circle cx={g.centre} cy={g.centre} r={g.ring} />
            <path d={`M${g.centre - 9} ${g.centre}h18M${g.centre} ${g.centre - 9}v18`} />
          </g>
        )}
        <circle cx={g.centre} cy={g.centre} r={g.radius} className="plate-edge" />
      </svg>
      {caption && (
        <figcaption className="mt-3 flex items-baseline justify-between gap-4 border-t border-rule pt-2 font-mono text-[11px] uppercase tracking-[0.08em] text-ink-soft">
          <span>{view.label}</span>
          <span>{view.radius > 0 ? `Centred ${formatCoordinates(view)}` : "Orthographic projection"}</span>
        </figcaption>
      )}
    </figure>
  );
}
