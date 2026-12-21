import type { ReactNode } from "react";

/** Page opening: label, serif headline and a standfirst set in a narrower column. */
export function PageHeader({
  eyebrow,
  title,
  intro,
  aside,
}: {
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  aside?: ReactNode;
  variant?: "network" | "grid" | "orbit" | "meridian";
  image?: string;
  imageAlt?: string;
}) {
  return (
    <section className="border-b border-rule">
      <div className="container-x grid gap-8 pb-12 pt-12 md:pb-16 md:pt-20 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-8">
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="display-1 mt-5 text-balance">{title}</h1>
        </div>
        {(intro || aside) && (
          <div className="self-end lg:col-span-4">
            {intro && <p className="standfirst text-pretty">{intro}</p>}
            {aside}
          </div>
        )}
      </div>
    </section>
  );
}
