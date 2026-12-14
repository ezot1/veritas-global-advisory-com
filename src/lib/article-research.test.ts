import { describe, expect, it } from "vitest";
import { z } from "zod";
import { cleanSourceUrl, ARTICLE_INTERVAL_DAYS, researchArticleResponseSchema, researchArticleSchema, researchPrompt, validateResearchSources } from "./article-research";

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
