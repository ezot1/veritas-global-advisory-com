import { Link } from "@tanstack/react-router";
import { LogoMark } from "./Logo";

const sections = [
  {
    title: "Read",
    links: [
      { to: "/insights", label: "Research archive" },
      { to: "/sample-briefing", label: "Sample briefing" },
    ],
  },
  {
    title: "The firm",
    links: [
      { to: "/about", label: "About" },
      { to: "/services", label: "Services" },
      { to: "/leadership", label: "Leadership" },
    ],
  },
  {
    title: "Work with us",
    links: [
      { to: "/contact", label: "Contact" },
      { to: "/talent", label: "Talent network" },
      { to: "/careers", label: "Careers" },
    ],
  },
] as const;

const emails = [
  ["General", "info@veritasglobaladvisory.org"],
  ["Business", "business@veritasglobaladvisory.org"],
  ["Research", "research@veritasglobaladvisory.org"],
  ["Careers", "careers@veritasglobaladvisory.org"],
  ["Media", "media@veritasglobaladvisory.org"],
] as const;

export function SiteFooter() {
  return (
    <footer className="mt-20 bg-paper-deep text-ink">
      <div className="rule-double" />
      <div className="container-x grid gap-12 py-14 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="flex items-center gap-3">
            <LogoMark size={40} />
            <span className="font-serif text-2xl leading-none">Veritas Global Advisory</span>
          </div>
          <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-ink-soft">
            A consulting, research and advisory firm. We publish sourced briefings on politics, trade,
            security and governance, and take private commissions.
          </p>
          <p className="dateline mt-5">Headquarters: Miami, Florida, USA</p>
        </div>

        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-4">
          {sections.map((section) => (
            <div key={section.title}>
              <h2 className="dateline mb-4">{section.title}</h2>
              <ul className="space-y-2.5 text-[15px]">
                {section.links.map((l) => (
                  <li key={l.to}>
                    <Link to={l.to} className="story-link">{l.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="lg:col-span-4">
          <h2 className="dateline mb-4">Write to us</h2>
          <ul className="text-[15px]">
            {emails.map(([label, address]) => (
              <li key={address} className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-3 border-t border-rule py-2">
                <span className="text-ink-soft">{label}</span>
                <a href={`mailto:${address}`} className="break-all hover:text-oxblood">{address}</a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-rule">
        <div className="container-x py-5">
          <p className="dateline">© 2026 Veritas Global Advisory. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
