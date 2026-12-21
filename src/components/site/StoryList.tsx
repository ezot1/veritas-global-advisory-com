import { Link } from "@tanstack/react-router";
import type { Article } from "@/data/articles";
import { displaySummary, displayTitle } from "@/lib/region-plate";

/** Compact text-only story: date line, serif headline, optional summary. */
export function StoryItem({ article, summary = false, size = "md" }: { article: Article; summary?: boolean; size?: "md" | "lg" }) {
  return (
    <article className="border-t border-rule pt-4">
      <p className="dateline">
        <time>{article.date}</time> <span aria-hidden="true">/</span> {article.region}
      </p>
      <h3 className={`mt-2 font-serif font-medium leading-[1.18] text-ink ${size === "lg" ? "text-[1.6rem]" : "text-[1.3rem]"}`}>
        <Link to="/insights/$slug" params={{ slug: article.slug }} className="hover:text-oxblood">
          <span className="story-link">{displayTitle(article.title)}</span>
        </Link>
      </h3>
      {summary && <p className="mt-3 line-clamp-4 text-[15px] leading-relaxed text-ink-soft">{displaySummary(article.summary)}</p>}
      <p className="mt-3 text-[13px] text-ink-soft">{article.author}</p>
    </article>
  );
}
