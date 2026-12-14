import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ rpc: vi.fn(), generate: vi.fn(), from: vi.fn() }));
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: { rpc: mocks.rpc, from: mocks.from } }));
vi.mock("@lovable.dev/ai-gateway", () => ({ generateResponse: mocks.generate, GatewayError: class extends Error {} }));
import { generateArticle } from "./article-generator.server";

describe("article pause recovery", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.from.mockReturnValue({
      select: () => ({
        order: () => ({
          limit: () => Promise.resolve({ data: [], error: null }),
        }),
      }),
    });
  });
  it("does not run the provider when automatic generation is paused", async () => {
    mocks.rpc.mockResolvedValue({ data: null, error: null });
    await expect(generateArticle(false)).rejects.toThrow("paused");
    expect(mocks.rpc).toHaveBeenCalledWith("claim_article_generation", expect.objectContaining({ p_manual: false, p_resume: false }));
    expect(mocks.generate).not.toHaveBeenCalled();
  });
  it("requests exactly one explicitly approved attempt and retains a pause on failure", async () => {
    mocks.rpc.mockResolvedValueOnce({ data: 0, error: null }).mockResolvedValue({ error: null });
    mocks.generate.mockRejectedValue(new Error("Invalid research"));
    await expect(generateArticle(true, true)).rejects.toThrow("Invalid research");
    expect(mocks.rpc).toHaveBeenCalledWith("claim_article_generation", expect.objectContaining({ p_manual: true, p_resume: true }));
    expect(mocks.generate).toHaveBeenCalledTimes(1);
    expect(mocks.rpc).toHaveBeenCalledWith("fail_article_generation", expect.objectContaining({ p_reason: "Research generation needs review before another attempt" }));
    expect(mocks.rpc).not.toHaveBeenCalledWith("complete_article_generation", expect.anything());
  });
  it("uses an admin-commissioned topic without bypassing research and publication checks", async () => {
    const topic = "Documented foreign-state exploitation of religious organisations in the Americas";
    const urls = [1, 2, 3, 4].map((index) => `https://example.org/official-report-${index}`);
    const article = {
      title: "Faith Must Not Become a Cover for Foreign Coercion",
      summary: "A sourced assessment of violent religious extremism and documented foreign-state exploitation of religious organisations, while protecting peaceful worship and lawful political opposition.",
      body: Array.from({ length: 10 }, (_, index) => `Paragraph ${index + 1} presents independently synthesized, evidence-based analysis with sufficient substantive detail and a numbered citation [${(index % 4) + 1}].`),
      sources: urls.map((url, index) => ({ title: `Official report ${index + 1} on foreign interference`, url })),
    };
    mocks.from.mockReturnValue({
      select: () => ({
        order: () => ({
          limit: () => Promise.resolve({
            data: ["Africa", "Europe", "Asia", "South America", "Oceania"].map((continent) => ({ continent, created_at: "2026-12-01T00:00:00Z" })),
            error: null,
          }),
        }),
      }),
    });
    mocks.rpc.mockResolvedValueOnce({ data: 0, error: null }).mockResolvedValueOnce({ data: true, error: null });
    mocks.generate.mockResolvedValue({
      status: "completed",
      output: [
        { type: "web_search_call", action: { type: "search", sources: urls.map((url) => ({ url })) } },
        { type: "message", content: [{ type: "output_text", text: JSON.stringify(article), annotations: [] }] },
      ],
    });

    await expect(generateArticle(true, true, topic)).resolves.toEqual(expect.objectContaining({ region: "Americas", title: article.title }));
    expect(mocks.generate).toHaveBeenCalledWith(expect.objectContaining({ input: expect.stringContaining(topic) }));
    expect(mocks.rpc).toHaveBeenCalledWith("complete_article_generation", expect.objectContaining({
      p_article: expect.objectContaining({ region: "Americas", title: article.title }),
    }));
  });
  it("records the content-filter reason and never retries or publishes its incomplete output", async () => {
    mocks.rpc.mockResolvedValueOnce({ data: 0, error: null }).mockResolvedValue({ error: null });
    mocks.generate.mockResolvedValue({ status: "incomplete", incomplete_details: { reason: "content_filter" }, output: [] });
    await expect(generateArticle(true, true)).rejects.toThrow("content filter");
    expect(mocks.generate).toHaveBeenCalledTimes(1);
    expect(mocks.rpc).toHaveBeenCalledWith("fail_article_generation", expect.objectContaining({ p_reason: expect.stringContaining("content filter") }));
    expect(mocks.rpc).not.toHaveBeenCalledWith("complete_article_generation", expect.anything());
  });
});