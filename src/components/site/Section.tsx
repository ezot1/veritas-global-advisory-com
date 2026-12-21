import type { ReactNode } from "react";

/** Content band with the label in a narrow left column and the content beside it. */
export function Section({
  eyebrow,
  title,
  intro,
  children,
  className = "",
}: {
  eyebrow?: string;
  title?: ReactNode;
  intro?: ReactNode;
  children?: ReactNode;
  className?: string;
  dark?: boolean;
  backdrop?: boolean;
  backdropVariant?: "network" | "grid" | "orbit" | "meridian";
  image?: string;
  imageAlt?: string;
}) {
  const hasHeading = Boolean(eyebrow || title || intro);
  return (
    <section className={`py-14 md:py-20 ${className}`}>
      <div className={`container-x ${hasHeading ? "grid gap-8 lg:grid-cols-12 lg:gap-10" : ""}`}>
        {hasHeading && (
          <div className="lg:col-span-4">
            <div className="border-t border-ink pt-4 lg:sticky lg:top-36">
              {eyebrow && <p className="eyebrow">{eyebrow}</p>}
              {title && <h2 className="display-3 mt-3 text-balance">{title}</h2>}
              {intro && <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-ink-soft text-pretty">{intro}</p>}
            </div>
          </div>
        )}
        <div className={hasHeading ? "min-w-0 lg:col-span-8" : ""}>{children}</div>
      </div>
    </section>
  );
}
