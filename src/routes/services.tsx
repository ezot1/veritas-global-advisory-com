import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/site/PageHeader";
import { Section } from "@/components/site/Section";
import { Link } from "@tanstack/react-router";

const SERVICE_ITEMS = [
  "International Business Consulting",
  "Public Policy & Governance",
  "Political Risk Analysis",
  "Security & Risk Advisory",
  "Human Rights & Social Impact",
  "Research & Intelligence Services",
];

export const Route = createFileRoute("/services")({
  head: () => ({
    meta: [
      { title: "Services | Veritas Global Advisory" },
      { name: "description", content: "Six services from Veritas Global Advisory: business consulting, policy and governance, political risk, security, human rights and research." },
      { property: "og:title", content: "Services | Veritas Global Advisory" },
      { property: "og:description", content: "What each service covers and the kinds of work clients commission." },
      { property: "og:url", content: "https://veritasglobaladvisory.org/services" },
    ],
    links: [{ rel: "canonical", href: "https://veritasglobaladvisory.org/services" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "ProfessionalService",
          name: "Veritas Global Advisory",
          url: "https://veritasglobaladvisory.org/services",
          areaServed: "Worldwide",
          makesOffer: SERVICE_ITEMS.map((s) => ({
            "@type": "Offer",
            itemOffered: { "@type": "Service", name: s },
          })),
        }),
      },
    ],
  }),
  component: ServicesPage,
});

const services = [
  {
    title: "International Business Consulting",
    summary: "Plans for entering a market, checks on prospective partners and support for organisations expanding into a country whose rules they do not yet know.",
    items: ["Market Entry Strategy", "Business Expansion Advisory", "Investment Facilitation", "Trade Advisory", "International Partnerships"],
  },
  {
    title: "Public Policy & Governance",
    summary: "Assessments of how institutions work, advice on regulation and support for reform programmes run by public bodies and their partners.",
    items: ["Policy Analysis", "Governance Assessments", "Institutional Development", "Public Sector Reform", "Stakeholder Engagement"],
  },
  {
    title: "Political Risk Analysis",
    summary: "Analysis of a country's politics and economy: elections, coalition stability, exposure to sanctions and likely changes in policy.",
    items: ["Country Risk Reports", "Election Monitoring Assessments", "Political Economy Analysis", "Regulatory Forecasting", "Geopolitical Briefings"],
  },
  {
    title: "Security & Risk Advisory",
    summary: "Reporting on regional conflict, reviews of operating conditions and contingency planning for teams working in unstable areas.",
    items: ["Regional Security Assessments", "Conflict Analysis", "Crisis Monitoring", "Security Environment Reporting", "Risk Management Support"],
  },
  {
    title: "Human Rights & Social Impact",
    summary: "Independent reviews of human rights conditions, studies of how a project affects the people around it and ESG due diligence.",
    items: ["Human Rights Assessments", "Social Impact Evaluations", "Community Engagement Studies", "ESG Advisory Support"],
  },
  {
    title: "Research & Intelligence Services",
    summary: "Commissioned country studies, due diligence on counterparties and sector reports built from published and primary sources.",
    items: ["Country Studies", "Due Diligence Research", "Strategic Reports", "Sector Analysis", "Trend Forecasting"],
  },
];

function ServicesPage() {
  return (
    <>
      <PageHeader
        eyebrow="Services"
        title="Six kinds of work, usually combined."
        intro="Most commissions draw on more than one service. A market entry study, for example, needs political risk analysis and due diligence as well as commercial advice."
      />
      <section className="py-10 md:py-14">
        <div className="container-x">
          <ol className="border-b border-ink">
            {services.map((s, idx) => (
              <li key={s.title} className="grid gap-x-10 gap-y-5 border-t border-ink py-9 md:py-11 lg:grid-cols-12">
                <div className="lg:col-span-5">
                  <p className="dateline">{String(idx + 1).padStart(2, "0")}</p>
                  <h2 className="mt-2 font-serif text-[1.9rem] font-medium leading-[1.1] md:text-[2.3rem]">{s.title}</h2>
                </div>
                <p className="font-serif text-[1.15rem] leading-relaxed text-ink lg:col-span-4">{s.summary}</p>
                <ul className="text-[15px] lg:col-span-3">
                  {s.items.map((i) => (
                    <li key={i} className="border-t border-rule py-2 first:border-0 first:pt-0">{i}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
          <div className="mt-10 flex flex-wrap items-center justify-between gap-6">
            <p className="max-w-xl text-[15px] leading-relaxed text-ink-soft">
              To discuss a commission, tell us the country, the sector and the decision you are facing.
            </p>
            <Link to="/contact" className="btn-primary">Send an inquiry</Link>
          </div>
        </div>
      </section>
    </>
  );
}
