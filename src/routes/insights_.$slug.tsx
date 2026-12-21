import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Section } from "@/components/site/Section";
import { findArticle, articles } from "@/data/articles";
import { listGeneratedArticles } from "@/lib/articles.functions";
import { ShareButtons } from "@/components/site/ShareButtons";
import { ArticleBody } from "@/components/site/ArticleBody";
import { RegionPlate } from "@/components/site/RegionPlate";
import { displaySummary, displayTitle } from "@/lib/region-plate";

export const Route = createFileRoute("/insights_/$slug")({
  loader: async ({ params }) => {
    let article = findArticle(params.slug);
    if (!article) {
      const generated = await listGeneratedArticles().catch(() => []);
      article = generated.find((a) => a.slug === params.slug);
    }
    if (!article) throw notFound();
    return { article };
  },
  head: ({ params, loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.article.title} | Veritas Global Advisory` },
          { name: "description", content: loaderData.article.summary },
          { property: "og:title", content: loaderData.article.title },
          { property: "og:description", content: loaderData.article.summary },
          { property: "og:type", content: "article" },
          { name: "twitter:card", content: "summary_large_image" },
          ...(loaderData.article.img.startsWith("https://") ? [{ name: "twitter:image", content: loaderData.article.img }] : []),
          { property: "og:url", content: `https://veritasglobaladvisory.org/insights/${params.slug}` },
          { property: "og:image", content: loaderData.article.img.startsWith("http") ? loaderData.article.img : `https://veritasglobaladvisory.org${loaderData.article.img}` },
          { property: "article:author", content: loaderData.article.author },
          { property: "article:published_time", content: loaderData.article.date },
        ]
      : [{ title: "Briefing | Veritas Global Advisory" }, { name: "robots", content: "noindex" }],
    links: loaderData
      ? [{ rel: "canonical", href: `https://veritasglobaladvisory.org/insights/${params.slug}` }]
      : [],
    scripts: loaderData
      ? [
          {
            type: "application/ld+json",
            children: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Article",
              headline: loaderData.article.title,
              description: loaderData.article.summary,
              author: { "@type": "Person", name: loaderData.article.author },
              datePublished: loaderData.article.date,
              image: loaderData.article.img.startsWith("http") ? loaderData.article.img : `https://veritasglobaladvisory.org${loaderData.article.img}`,
              publisher: {
                "@type": "Organization",
                name: "Veritas Global Advisory",
                logo: { "@type": "ImageObject", url: "https://veritasglobaladvisory.org/favicon.png" },
              },
              mainEntityOfPage: `https://veritasglobaladvisory.org/insights/${params.slug}`,
            }),
          },
        ]
      : [],
  }),
  notFoundComponent: () => (
    <Section>
      <h1 className="display-2">Article not found</h1>
      <p className="mt-4 text-muted-foreground">The briefing you requested is unavailable.</p>
      <Link to="/insights" className="link-arrow mt-8">Back to the research archive</Link>
    </Section>
  ),
  errorComponent: ({ reset }) => (
    <Section>
      <h1 className="display-3">Something went wrong.</h1>
      <button onClick={reset} className="btn-primary mt-6">Retry</button>
    </Section>
  ),
  component: ArticlePage,
});

function ArticlePage() {
  const { article } = Route.useLoaderData();
  const related = articles.filter((a) => a.slug !== article.slug).slice(0, 3);
  const words = article.body.join(" ").split(/\s+/).length;
  const readTime = Math.max(5, Math.round(words / 220));

  return (
    <>
      <header className="border-b border-ink">
        <div className="container-x grid gap-10 pb-12 pt-8 md:pt-12 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-8">
            <Link to="/insights" className="dateline block w-fit underline underline-offset-4 hover:text-oxblood">← Research archive</Link>
            <p className="eyebrow mt-8 flex">{article.tag} <span aria-hidden="true">/</span> {article.region}</p>
            <h1 className="mt-4 font-serif text-[2.3rem] font-medium leading-[1.05] tracking-tight text-balance sm:text-5xl lg:text-[3.6rem]">{displayTitle(article.title)}</h1>
            <p className="standfirst mt-6 max-w-3xl text-pretty">{displaySummary(article.summary)}</p>
            <p className="dateline mt-8 border-t border-rule pt-4">
              By {article.author} <span aria-hidden="true">/</span> <time>{article.date}</time> <span aria-hidden="true">/</span> {readTime} min read
            </p>
          </div>
          <div className="hidden lg:col-span-4 lg:block">
            <RegionPlate region={article.region} continent={article.continent} />
          </div>
        </div>
      </header>

      <div className="container-x grid gap-14 py-12 md:py-16 lg:grid-cols-12">
        <article className="min-w-0 lg:col-span-8">
          <div className="max-w-[44rem]">
            <ArticleBody body={article.body} />
            <div className="mt-12 border-t border-rule pt-6">
              <ShareButtons title={article.title} summary={article.summary} slug={article.slug} />
            </div>
            <p className="mt-8 text-sm leading-relaxed text-ink-soft">
              Published by Veritas Global Advisory. The views are those of the authors and are not investment advice.
            </p>
          </div>
        </article>

        <aside className="lg:col-span-4">
          <div className="border-t border-ink pt-4 lg:sticky lg:top-36">
            <h2 className="eyebrow mb-2">More research</h2>
            <ul>
              {related.map((r) => (
                <li key={r.slug} className="border-b border-rule py-4">
                  <p className="dateline">{r.date}</p>
                  <Link to="/insights/$slug" params={{ slug: r.slug }} className="mt-1 block font-serif text-[1.15rem] leading-snug hover:text-oxblood">
                    <span className="story-link">{r.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </>
  );
}
