import { describe, expect, it } from "vitest";
import { z } from "zod";
import { cleanSourceUrl, parseResearchArticle, requireCompletedResearch, ARTICLE_INTERVAL_DAYS, researchArticleResponseSchema, researchArticleSchema, researchPrompt, validateResearchSources } from "./article-research";

describe("article research rules", () => {
  it("uses the requested two-week interval", () => expect(ARTICLE_INTERVAL_DAYS).toBe(14));
  it("restores the shorter institutional briefing style", () => {
    const prompt = researchPrompt("Africa", "regional integration", "2026-12-14");
    expect(prompt).toContain("approximately 1,200-word institutional research briefing");
    expect(prompt).toContain("10-14 substantive paragraphs");
    expect(prompt).not.toContain("doctoral-level");
  });
  it("requires independent synthesis instead of protected source wording", () => {
    const prompt = researchPrompt("North America", "trade and investment", "2026-12-14");
    expect(prompt).toContain("independent synthesis across sources");
    expect(prompt).toContain("do not reproduce, quote, excerpt, or closely paraphrase source wording");
    expect(prompt).toContain("brief factual descriptions");
    expect(prompt).toContain("rather than copying headlines");
  });
  it("does not send the unsupported URI format to the AI provider", () => {
    const schema = JSON.stringify(z.toJSONSchema(researchArticleResponseSchema));
    expect(schema).not.toContain('"format":"uri"');
  });
  it("rejects generic short articles without sourced evidence", () => {
    expect(researchArticleSchema.safeParse({ title: "A generic regional overview", summary: "Generic", body: ["Commentary"], sources: [] }).success).toBe(false);
  });
  it("rejects citations to sources not found during research", () => {
    expect(() => validateResearchSources({ title: "Research", summary: "Summary", body: ["Evidence [1]"], sources: [{ title: "Invented source", url: "https://example.org/invented" }] }, new Set())).toThrow("not returned");
  });
});
it("strips stray trailing punctuation from source URLs", () => {
  expect(cleanSourceUrl("https://example.org/report.html)")).toBe("https://example.org/report.html");
});

const urls = ["https://example.org/report.pdf", "https://example.org/report_(2026)", "https://example.org/third", "https://example.org/fourth"];
function draft() {
  return {
    title: "Regional institutions face a consequential test",
    summary: "An independently researched assessment of regional institutions and their response to changing economic and security conditions.",
    body: Array.from({ length: 10 }, (_, i) => `This substantive paragraph assesses regional evidence and institutional developments with sufficient detail to support analysis [${i % 4 + 1}].`),
    sources: urls.map((url, i) => ({ title: `Official source ${i + 1}`, url })),
  };
}
it("cleans a trailing punctuation error before final validation only against researched URLs", () => {
  const article = draft();
  article.sources[0]!.url += ").";
  expect(parseResearchArticle(JSON.stringify(article), new Set(urls)).sources[0]?.url).toBe(urls[0]);
});
it("preserves a legitimate researched URL ending in parentheses", () => {
  expect(parseResearchArticle(JSON.stringify(draft()), new Set(urls)).sources[1]?.url).toBe(urls[1]);
});
it("does not turn an unresearched link into an accepted source", () => {
  const article = draft();
  article.sources[0]!.url = "https://example.org/fabricated).";
  expect(() => parseResearchArticle(JSON.stringify(article), new Set(urls))).toThrow("not returned by web research");
});
it("continues to reject citations missing from the bibliography", () => {
  const article = draft();
  article.body[0] += " Unsupported citation [9].";
  expect(() => parseResearchArticle(JSON.stringify(article), new Set(urls))).toThrow("citations do not match");
});
it("distinguishes a content filter from an ordinary incomplete response", () => {
  expect(() => requireCompletedResearch("incomplete", "content_filter", false)).toThrow("content filter");
  expect(() => requireCompletedResearch("incomplete", "max_output_tokens", false)).toThrow("unfinished response");
});
it("never accepts a refusal even on a completed response", () => {
  expect(() => requireCompletedResearch("completed", undefined, true)).toThrow("declined this request");
  expect(() => requireCompletedResearch("completed", undefined, false)).not.toThrow();
});

describe("briefing writing instructions", () => {
  it("asks for concrete, named and varied reporting without formulaic phrasing", () => {
    const prompt = researchPrompt("Europe", "energy resilience", "2026-12-21", { leadStyle: "one figure, what it measures and why it moved", recentTitles: ["Navigating the New Order"] });
    expect(prompt).toContain("Open the first paragraph with one figure");
    expect(prompt).toContain("Name the source in the sentence itself");
    expect(prompt).toContain("Do not write formulaic prose");
    expect(prompt).toContain('"Navigating the New Order"');
    expect(prompt).toContain("must not include the firm's name");
    expect(prompt).not.toMatch(/[\u2013\u2014]/);
  });

  it("keeps the source and citation rules when no options are given", () => {
    const prompt = researchPrompt("Africa", "trade", "2026-12-21");
    expect(prompt).toContain("Use only source URLs actually returned by web research");
    expect(prompt).not.toContain("Recent Veritas titles");
  });
});
