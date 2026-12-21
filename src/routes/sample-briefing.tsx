import { createFileRoute, Link } from "@tanstack/react-router";
import { articles } from "@/data/articles";
import { RegionPlate } from "@/components/site/RegionPlate";
import { ArticleBody } from "@/components/site/ArticleBody";

const sample = articles.find((article) => article.slug === "nearshoring-mexico-vs-vietnam-comparison");

export const Route = createFileRoute("/sample-briefing")({
  head: () => ({
    meta: [
      { title: "Sample Briefing: Nearshoring | Veritas Global Advisory" },
      { name: "description", content: "Read a published Veritas briefing comparing Mexico and Vietnam as nearshoring hubs. A public research sample, not a client case study." },
      { property: "og:title", content: "Sample Briefing | Veritas Global Advisory" },
      { property: "og:description", content: "Published analysis on Mexico, Vietnam and supply-chain diversification, presented as a public research sample." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://veritasglobaladvisory.org/sample-briefing" }],
  }),
  component: SampleBriefingPage,
});

function SampleBriefingPage() {
  if (!sample) return <div className="container-x py-24">Sample briefing unavailable.</div>;

  return (
    <>
      <header className="border-b border-ink">
        <div className="container-x grid gap-10 pb-12 pt-8 md:pt-12 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-8">
            <Link to="/insights" className="dateline block w-fit underline underline-offset-4 hover:text-oxblood">← Research archive</Link>
            <p className="eyebrow mt-8 flex">Sample briefing</p>
            <h1 className="mt-4 font-serif text-[2.3rem] font-medium leading-[1.05] tracking-tight text-balance sm:text-5xl lg:text-[3.6rem]">{sample.title}</h1>
            <p className="standfirst mt-6 max-w-3xl text-pretty">{sample.summary}</p>
            <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-4 border-t border-rule pt-4 text-[15px]">
              <div><dt className="dateline">Published</dt><dd className="mt-1">{sample.date}</dd></div>
              <div><dt className="dateline">Region</dt><dd className="mt-1">{sample.region}</dd></div>
              <div><dt className="dateline">Category</dt><dd className="mt-1">{sample.tag}</dd></div>
            </dl>
          </div>
          <div className="hidden lg:col-span-4 lg:block">
            <RegionPlate region={sample.region} />
          </div>
        </div>
      </header>

      <div className="container-x grid gap-14 py-12 md:py-16 lg:grid-cols-12">
        <article className="min-w-0 lg:col-span-8">
          <div className="max-w-[44rem]">
            <p className="mb-10 border-l-2 border-oxblood pl-5 text-[15px] leading-relaxed text-ink-soft">
              Public research sample. This is an existing published briefing, not a commissioned client report or a claim of client results. Original byline: {sample.author}.
            </p>
            <h2 className="mb-6 text-2xl font-medium">The briefing</h2>
            <ArticleBody body={sample.body} />
          </div>
        </article>
        <aside className="lg:col-span-4">
          <div className="space-y-8 border-t border-ink pt-4 lg:sticky lg:top-36">
            <div>
              <h2 className="eyebrow">Publication details</h2>
              <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">Reproduced from the public Veritas research archive. The original publication date and byline are retained.</p>
              <Link to="/insights/$slug" params={{ slug: sample.slug }} className="link-arrow mt-4">Original publication</Link>
            </div>
            <div className="border-t border-rule pt-6">
              <h2 className="eyebrow">Discuss a research brief</h2>
              <Link to="/contact" className="btn-ghost mt-4">Contact Veritas</Link>
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
