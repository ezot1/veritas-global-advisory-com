import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/site/PageHeader";
import { Section } from "@/components/site/Section";

export const Route = createFileRoute("/leadership")({
  head: () => ({
    meta: [
      { title: "Leadership | Veritas Global Advisory" },
      { name: "description", content: "The board of directors, executive team, advisory council and regional divisions of Veritas Global Advisory." },
      { property: "og:title", content: "Leadership | Veritas Global Advisory" },
      { property: "og:description", content: "The board, executive team and advisory council of Veritas Global Advisory." },
      { property: "og:url", content: "https://veritasglobaladvisory.org/leadership" },
    ],
    links: [{ rel: "canonical", href: "https://veritasglobaladvisory.org/leadership" }],
  }),
  component: LeadershipPage,
});

const board = [
  { name: "Sir Edmund Whitcombe", role: "Chairperson", bio: "Former diplomat; 30+ years in international affairs." },
  { name: "Dr. Amara Diallo", role: "Vice Chairperson", bio: "Economist and former central bank advisor." },
  { name: "Prof. Henry Okonkwo", role: "Independent Director", bio: "Public policy scholar, governance specialist." },
];
const execs = [
  { name: "Dr. Yusra Khan", role: "Chief Executive Officer" },
  { name: "Marcus Lindqvist", role: "Deputy CEO" },
  { name: "Sofia Reyes", role: "Chief Operating Officer" },
  { name: "Dr. Tarek Halabi", role: "Chief Strategy Officer" },
  { name: "Olivia Brennan", role: "Chief Financial Officer" },
];
const council = [
  { name: "Ambassador R. Suzuki", role: "Senior Fellow · Asia-Pacific" },
  { name: "Dr. C. van Heerden", role: "Distinguished Scholar · Africa" },
  { name: "Prof. M. Volkov", role: "Senior Fellow · Europe & Eurasia" },
  { name: "Dr. F. Al-Rashid", role: "Regional Advisor · Middle East" },
  { name: "Hon. P. Castillo", role: "Senior Fellow · Americas" },
];

const divisions = ["Africa", "Asia-Pacific", "Europe", "Middle East", "Americas"];

function LeadershipPage() {
  return (
    <>
      <PageHeader
        eyebrow="Leadership"
        title="Who runs the firm."
        intro="The board of directors, the executive team and the advisory council."
      />

      <Section eyebrow="Board of directors" title="Oversight.">
        <People people={board} />
      </Section>

      <Section eyebrow="Executive team" title="Day-to-day management." className="border-t border-rule">
        <People people={execs} />
      </Section>

      <Section eyebrow="Advisory council" title="Fellows and regional advisers." className="border-t border-rule">
        <People people={council} />
      </Section>

      <Section eyebrow="Regional divisions" title="How the work is organised." className="border-t border-rule">
        <ul className="flex flex-wrap gap-x-8 gap-y-2 font-serif text-[1.3rem]">
          {divisions.map((d) => <li key={d}>{d}</li>)}
        </ul>
      </Section>
    </>
  );
}

function People({ people }: { people: { name: string; role: string; bio?: string }[] }) {
  return (
    <ul className="border-b border-rule">
      {people.map((p) => (
        <li key={p.name} className="grid gap-x-8 gap-y-1 border-t border-rule py-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          <div>
            <h3 className="font-serif text-[1.35rem] leading-snug">{p.name}</h3>
            <p className="dateline mt-1">{p.role}</p>
          </div>
          {p.bio && <p className="text-[15px] leading-relaxed text-ink-soft sm:pt-1">{p.bio}</p>}
        </li>
      ))}
    </ul>
  );
}
