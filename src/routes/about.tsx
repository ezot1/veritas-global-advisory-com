import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/site/PageHeader";
import { Section } from "@/components/site/Section";
import { Link } from "@tanstack/react-router";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About | Veritas Global Advisory" },
      { name: "description", content: "What Veritas Global Advisory does, how its research is produced and the standards it works to. Headquarters in Miami, Florida." },
      { property: "og:title", content: "About | Veritas Global Advisory" },
      { property: "og:description", content: "What the firm does, how its research is produced and the standards it works to." },
      { property: "og:url", content: "https://veritasglobaladvisory.org/about" },
    ],
    links: [{ rel: "canonical", href: "https://veritasglobaladvisory.org/about" }],
  }),
  component: AboutPage,
});

const values = [
  ["Integrity", "We report what the evidence supports, including when the answer is unwelcome."],
  ["Professionalism", "We agree the question, the scope and the deadline before work starts."],
  ["Evidence-based analysis", "Claims are tied to sources a reader can check."],
  ["Global perspective", "A country is read alongside its neighbours, its trading partners and its creditors."],
  ["Confidentiality", "Client questions and client material stay private."],
  ["Excellence", "Work is reviewed before it leaves the firm."],
  ["Diversity and inclusion", "We recruit across disciplines, languages and regions."],
  ["Independence", "Conclusions are ours and are not shaped to suit a sponsor."],
] as const;

function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="About"
        title="A research and advisory firm based in Miami."
        intro="Veritas Global Advisory studies how politics, regulation and security affect organisations that work across borders, and advises them on what to do next."
      />
      <Section eyebrow="What we do" title="Briefings in public, commissions in private.">
        <div className="max-w-2xl space-y-5 font-serif text-[1.25rem] leading-[1.6]">
          <p>
            We publish research briefings on this site. Each one takes a current development, such as
            a trade measure, an election or an infrastructure project, and sets out what happened,
            who is affected and what to watch.
          </p>
          <p>
            We also take private commissions. Clients ask for country studies, political and security
            risk assessments, due diligence on partners, and advice on entering a market or working
            with a public institution.
          </p>
        </div>
        <div className="mt-8 flex flex-wrap gap-x-8 gap-y-3">
          <Link to="/insights" className="link-arrow">Read the research</Link>
          <Link to="/services" className="link-arrow">See the services</Link>
        </div>
      </Section>
      <Section eyebrow="How we work" title="The standards we hold ourselves to." className="border-t border-rule">
        <dl className="border-b border-rule">
          {values.map(([name, meaning]) => (
            <div key={name} className="grid gap-x-8 gap-y-1 border-t border-rule py-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
              <dt className="font-serif text-[1.3rem] leading-snug">{name}</dt>
              <dd className="text-[15px] leading-relaxed text-ink-soft sm:pt-1">{meaning}</dd>
            </div>
          ))}
        </dl>
      </Section>
      <Section eyebrow="Where we are" title="Headquarters in Miami." className="border-t border-rule">
        <p className="max-w-xl text-[15px] leading-relaxed text-ink-soft">
          Our postal address and the email address for each team are on the contact page.
        </p>
        <Link to="/contact" className="link-arrow mt-6">Contact details</Link>
      </Section>
    </>
  );
}
