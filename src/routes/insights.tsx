import { createFileRoute, Link, useNavigate, useRouter } from "@tanstack/react-router";
import { PageHeader } from "@/components/site/PageHeader";
import { Section } from "@/components/site/Section";
import { StoryItem } from "@/components/site/StoryList";
import { useMemo, useState } from "react";
import { LoaderCircle, RotateCw } from "lucide-react";
import { articles as staticArticles } from "@/data/articles";
import { listGeneratedArticles } from "@/lib/articles.functions";
import { Button } from "@/components/ui/button";

const PAGE_SIZE = 18;

export const Route = createFileRoute("/insights")({
  validateSearch: (search: Record<string, unknown>): { page?: number } => {
    const page = Math.max(1, Number(search.page) || 1);
    return page > 1 ? { page } : {};
  },

  loader: async () => {
    const generated = await listGeneratedArticles().catch(() => []);
    return { generated };
  },
  pendingMs: 300,
  pendingComponent: () => (
    <>
      <PageHeader eyebrow="Research" title="The research archive."
        intro="Briefings on politics, trade, security and governance, newest first. Filter by subject or region, or search the titles." />
      <Section>
        <div role="status" className="flex items-center gap-3 text-muted-foreground">
          <LoaderCircle aria-hidden="true" className="h-5 w-5 animate-spin motion-reduce:animate-none" />
          Loading research briefings…
        </div>
      </Section>
    </>
  ),
  errorComponent: ({ reset }) => {
    const router = useRouter();
    return (
      <Section>
        <div role="alert" className="py-12">
          <h1 className="display-2">Research could not load</h1>
          <p className="mt-4 text-muted-foreground">Please try again in a moment.</p>
          <Button className="mt-6" onClick={() => { void router.invalidate(); reset(); }}>
            <RotateCw aria-hidden="true" className="h-4 w-4" /> Try again
          </Button>
        </div>
      </Section>
    );
  },
  notFoundComponent: () => (
    <Section>
      <h1 className="display-2">Research page not found</h1>
      <Button asChild variant="outline" className="mt-6"><Link to="/insights">Return to research</Link></Button>
    </Section>
  ),
  head: () => ({
    meta: [
      { title: "Research archive | Veritas Global Advisory" },
      { name: "description", content: "The Veritas Global Advisory research archive: briefings on politics, trade, security and governance, newest first." },
      { property: "og:title", content: "Research archive | Veritas Global Advisory" },
      { property: "og:description", content: "Browse every published briefing by subject and region." },
      { property: "og:url", content: "https://veritasglobaladvisory.org/insights" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://veritasglobaladvisory.org/insights" }],
  }),
  component: InsightsPage,
});

const categories = ["All", "Global Affairs", "Education & Soft Power", "Politics & Governance", "Business & Investment", "Africa Watch", "Asia Focus", "Europe & Eurasia", "Americas Briefing", "Middle East Insights"];
const regions = ["All Regions", "Africa", "Asia-Pacific", "Europe", "Middle East", "Americas"];

function InsightsPage() {
  const { generated } = Route.useLoaderData();
  const articles = useMemo(
    () =>
      [...generated, ...staticArticles].sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      ),
    [generated]
  );
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const [reg, setReg] = useState("All Regions");

  const filtered = useMemo(() => articles.filter((a) =>
    (cat === "All" || a.tag === cat) &&
    (reg === "All Regions" || a.region === reg) &&
    (q === "" || a.title.toLowerCase().includes(q.toLowerCase()))
  ), [articles, q, cat, reg]);

  const { page = 1 } = Route.useSearch();
  const navigate = useNavigate({ from: "/insights" });
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pageCount);
  const paged = useMemo(
    () => filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE),
    [filtered, current]
  );

  const goTo = (p: number) => {
    navigate({ search: p > 1 ? { page: p } : {}, resetScroll: false });
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const resetPageForFilter = () => {
    if (page !== 1) void navigate({ search: {}, resetScroll: false });
  };


  return (
    <>
      <PageHeader eyebrow="Research" title="The research archive."
        intro="Briefings on politics, trade, security and governance, newest first. Filter by subject or region, or search the titles." />

      <section className="py-10 md:py-14">
        <div className="container-x">
        <div className="grid gap-4 border-b border-ink pb-8 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <label htmlFor="research-search" className="field-label">Search titles</label>
            <input
              id="research-search"
              value={q}
              onChange={(e) => { setQ(e.target.value); resetPageForFilter(); }}
              placeholder="For example: lithium"
              className="field"
            />
          </div>
          <div>
            <label htmlFor="research-category" className="field-label">Subject</label>
            <select id="research-category" value={cat} onChange={(e) => { setCat(e.target.value); resetPageForFilter(); }} className="field">
              {categories.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="research-region" className="field-label">Region</label>
            <select id="research-region" value={reg} onChange={(e) => { setReg(e.target.value); resetPageForFilter(); }} className="field">
              {regions.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
        </div>
        <div className="flex flex-wrap items-baseline justify-between gap-4 py-5">
          <p className="dateline" aria-live="polite">{filtered.length} {filtered.length === 1 ? "briefing" : "briefings"}</p>
          <Link to="/sample-briefing" className="link-arrow">Read a sample briefing</Link>
        </div>

        <div className="grid gap-x-10 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
          {paged.map((a, index) => (
            <div key={a.slug} className={index === 0 && current === 1 ? "md:col-span-2" : ""}>
              <StoryItem article={a} summary size={index === 0 && current === 1 ? "lg" : "md"} />
            </div>
          ))}
        </div>
        {filtered.length === 0 && (
          <p className="py-16 text-center text-ink-soft">No briefings match these filters.</p>
        )}

        {pageCount > 1 && (
          <nav aria-label="Research archive pagination" className="mt-14 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => goTo(current - 1)}
              disabled={current === 1}
              className="inline-flex items-center gap-2 h-11 px-5 border border-rule text-sm text-ink disabled:opacity-40 disabled:cursor-not-allowed hover:border-ink transition-colors"
            >
              <span aria-hidden="true">←</span> Newer
            </button>
            <div className="flex items-center gap-2">
              {Array.from({ length: pageCount }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => goTo(p)}
                  aria-current={p === current ? "page" : undefined}
                  className={`h-11 w-11 text-sm border transition-colors ${
                    p === current
                      ? "border-ink bg-ink text-paper"
                      : "border-rule text-ink hover:border-ink"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => goTo(current + 1)}
              disabled={current === pageCount}
              className="inline-flex items-center gap-2 h-11 px-5 border border-rule text-sm text-ink disabled:opacity-40 disabled:cursor-not-allowed hover:border-ink transition-colors"
            >
              Older <span aria-hidden="true">→</span>
            </button>
          </nav>
        )}
        {pageCount > 1 && (
          <p className="dateline mt-4 text-center">
            Page {current} of {pageCount}
          </p>
        )}
        </div>
      </section>
    </>
  );
}
