import { createFileRoute, Link } from "@tanstack/react-router";
import { Section } from "@/components/site/Section";
import { Globe3D } from "@/components/site/Globe3D";
import { RegionPlate } from "@/components/site/RegionPlate";
import { StoryItem } from "@/components/site/StoryList";
import { listGlobeMarkers } from "@/lib/globe-markers.functions";
import { listGeneratedArticles } from "@/lib/articles.functions";
import { articles as staticArticles } from "@/data/articles";
import { countPublishedBriefings } from "@/lib/publication-count";
import { displaySummary, displayTitle } from "@/lib/region-plate";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Veritas Global Advisory | Research and advisory" },
      { name: "description", content: "Sourced research briefings on politics, trade, security and governance from Veritas Global Advisory, a consulting and advisory firm based in Miami." },
      { property: "og:title", content: "Veritas Global Advisory | Research and advisory" },
      { property: "og:description", content: "Read the latest briefing and browse the research archive. Veritas also takes private research and advisory commissions." },
      { property: "og:url", content: "https://veritasglobaladvisory.org/" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://veritasglobaladvisory.org/" }],
  }),
  loader: async ({ context }) => {
    const [markers, generated] = await Promise.all([
      context.queryClient.ensureQueryData({
        queryKey: ["globe-markers"],
        queryFn: () => listGlobeMarkers(),
      }),
      listGeneratedArticles().catch(() => []),
    ]);
    return { generated, markers };
  },
  errorComponent: ({ error }) => (
    <div role="alert" className="container-x py-24">
      {error instanceof Error ? error.message : "Something went wrong."}
    </div>
  ),
  notFoundComponent: () => <div className="container-x py-24">Not found.</div>,
  component: Index,
});

const practices = [
  { title: "International business consulting", body: "Market entry plans, partner checks and support for expansion across borders." },
  { title: "Public policy and governance", body: "Policy analysis, institutional assessments and support for public sector reform." },
  { title: "Political risk analysis", body: "Country risk reports, election assessments and forecasts of regulatory change." },
  { title: "Security and risk advisory", body: "Regional security assessments, conflict analysis and crisis monitoring." },
  { title: "Human rights and social impact", body: "Rights assessments, social impact evaluations and ESG advisory support." },
  { title: "Research and analysis", body: "Country studies, due diligence research and sector reports." },
];

function Index() {
  const { generated, markers } = Route.useLoaderData();
  const sorted = [...generated, ...staticArticles].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  );
  const latest = sorted[0];
  const secondary = sorted.slice(1, 5);
  const total = countPublishedBriefings(staticArticles, generated);

  return (
    <>
      {latest && (
        <section aria-labelledby="lead-headline" className="border-b border-ink">
          <div className="container-x grid gap-10 pb-12 pt-10 md:pt-14 lg:grid-cols-12 lg:gap-12 lg:pb-16">
            <div className="lg:col-span-7">
              <p className="eyebrow">
                Latest briefing <span aria-hidden="true">/</span> <time>{latest.date}</time>
              </p>
              <h1 id="lead-headline" className="mt-5 font-serif text-[2.5rem] font-medium leading-[1.03] tracking-tight text-balance sm:text-6xl lg:text-[4.4rem]">
                <Link to="/insights/$slug" params={{ slug: latest.slug }} className="hover:text-oxblood">
                  <span className="story-link">{displayTitle(latest.title)}</span>
                </Link>
              </h1>
              <p className="standfirst mt-7 max-w-2xl text-pretty">{displaySummary(latest.summary)}</p>
              <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
                <Link to="/insights/$slug" params={{ slug: latest.slug }} className="btn-primary">
                  Read the briefing <span aria-hidden="true">→</span>
                </Link>
                <p className="dateline">{latest.author} <span aria-hidden="true">/</span> {latest.tag}</p>
              </div>
            </div>
            <div className="lg:col-span-5 lg:pl-6">
              <RegionPlate region={latest.region} continent={latest.continent} className="mx-auto max-w-[26rem] lg:max-w-none" />
            </div>
          </div>
        </section>
      )}

      {secondary.length > 0 && (
        <section aria-labelledby="more-briefings" className="border-b border-rule">
          <div className="container-x py-10 md:py-12">
            <div className="mb-6 flex items-baseline justify-between gap-6">
              <h2 id="more-briefings" className="eyebrow">Also in the archive</h2>
              <Link to="/insights" className="link-arrow">All {total} briefings</Link>
            </div>
            <div className="grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
              {secondary.map((article) => <StoryItem key={article.slug} article={article} />)}
            </div>
          </div>
        </section>
      )}

      <Section eyebrow="The firm" title="Research first, then advice.">
        <div className="max-w-2xl space-y-5 font-serif text-[1.25rem] leading-[1.6] text-ink">
          <p>
            Veritas Global Advisory is a consulting, research and advisory firm with its headquarters in
            Miami, Florida. We write country and sector briefings, assess political and security risk,
            and advise organisations that are deciding whether and how to work in a market they do not
            know well.
          </p>
          <p>
            The briefings on this site are free to read. Private commissions follow the same method:
            a defined question, named sources and a written answer.
          </p>
        </div>
        <Link to="/about" className="link-arrow mt-8">About the firm</Link>
      </Section>

      <Section eyebrow="Services" title="What clients ask us to do." className="border-t border-rule">
        <ol className="border-b border-rule">
          {practices.map((practice, index) => (
            <li key={practice.title} className="grid gap-x-8 gap-y-1 border-t border-rule py-5 sm:grid-cols-[2.5rem_minmax(0,1fr)_minmax(0,1.2fr)]">
              <span className="dateline pt-1.5">{String(index + 1).padStart(2, "0")}</span>
              <h3 className="font-serif text-[1.35rem] leading-snug">{practice.title}</h3>
              <p className="text-[15px] leading-relaxed text-ink-soft sm:pt-1">{practice.body}</p>
            </li>
          ))}
        </ol>
        <Link to="/services" className="link-arrow mt-8">Services in detail</Link>
      </Section>

      <Section
        eyebrow="Locations"
        title="Find us on the globe."
        intro="The globe turns on its own. Point at a marker, or tap it, to see what it is. Selecting a marker opens the related page."
        className="border-t border-rule"
      >
        <div className="grid items-center gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)]">
          <div className="relative mx-auto aspect-square w-full max-w-md">
            <Globe3D markers={markers} />
          </div>
          {markers.length > 0 && (
            <ul className="border-b border-rule">
              {markers.map((marker) => (
                <li key={marker.id} className="flex items-baseline justify-between gap-6 border-t border-rule py-3">
                  <span className="font-serif text-lg">{marker.label}</span>
                  {marker.description && <span className="text-right text-[13px] text-ink-soft">{marker.description}</span>}
                </li>
              ))}
            </ul>
          )}
        </div>
      </Section>

      <section className="border-t border-ink">
        <div className="container-x grid gap-px bg-rule md:grid-cols-2">
          <div className="bg-background py-12 md:pr-12">
            <p className="eyebrow">Commission work</p>
            <h2 className="display-3 mt-3 max-w-md">Ask a question you need answered in writing.</h2>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-ink-soft">
              Tell us the country, the sector and the decision you are facing. The inquiry form goes to
              the relevant team.
            </p>
            <Link to="/contact" className="btn-primary mt-7">Send an inquiry</Link>
          </div>
          <div className="bg-background py-12 md:pl-12">
            <p className="eyebrow">Work with Veritas</p>
            <h2 className="display-3 mt-3 max-w-md">Analysts, researchers and practitioners can apply.</h2>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-ink-soft">
              Join the talent network to be considered for project work, or apply for a listed role.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/talent" className="btn-ghost">Join the talent network</Link>
              <Link to="/careers" className="btn-ghost">See open roles</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
