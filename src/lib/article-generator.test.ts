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
            data: ["Africa", "Europe", "Asia", "North America", "South America"].map((continent) => ({ continent, created_at: "2026-12-01T00:00:00Z" })),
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

    await expect(generateArticle(true, true, topic, "North America")).resolves.toEqual(expect.objectContaining({ region: "Americas", title: article.title }));
    expect(mocks.generate).toHaveBeenCalledWith(expect.objectContaining({ input: expect.stringContaining(topic) }));
    expect(mocks.rpc).toHaveBeenCalledWith("complete_article_generation", expect.objectContaining({
      p_article: expect.objectContaining({ region: "Americas", continent: "North America", tag: "Americas Briefing", image_url: expect.stringContaining("1485738422979"), title: article.title }),
    }));
    expect(mocks.generate).toHaveBeenCalledWith(expect.objectContaining({ input: expect.stringContaining("developments in North America") }));
    expect(mocks.generate.mock.calls[0]?.[0].input).not.toContain("developments in Oceania");
  });
  it("rejects a commissioned topic without geography before taking a lease or calling research", async () => {
    await expect(generateArticle(true, true, "Religious extremism in the Americas")).rejects.toThrow("Choose a continent");
    expect(mocks.rpc).not.toHaveBeenCalled();
    expect(mocks.generate).not.toHaveBeenCalled();
  });
  it("ignores a leftover commissioned continent when the topic is blank", async () => {
    mocks.rpc.mockResolvedValueOnce({ data: 0, error: null }).mockResolvedValue({ error: null });
    mocks.generate.mockRejectedValue(new Error("Stop before publication"));
    await expect(generateArticle(true, true, "  ", "North America")).rejects.toThrow("Stop before publication");
    expect(mocks.generate).toHaveBeenCalledWith(expect.objectContaining({ input: expect.stringContaining("developments in Africa") }));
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

describe("circular rotation in the generator", () => {
  const urls = [1, 2, 3, 4].map((index) => `https://example.org/official-document-${index}`);
  const article = {
    title: "Brussels Sets a Storage Target It May Not Be Able to Fund",
    summary: "A sourced assessment of a specific European policy decision, the institutions responsible, the amounts involved and the next dated event that will decide its effect.",
    body: Array.from({ length: 10 }, (_, index) => `Paragraph ${index + 1} sets out a named institution, a dated decision and an amount, with independent analysis of what it changes and a numbered citation [${(index % 4) + 1}].`),
    sources: urls.map((url, index) => ({ title: `Official document ${index + 1} from a public institution`, url })),
  };
  const completed = () => ({
    status: "completed",
    output: [
      { type: "web_search_call", action: { type: "search", sources: urls.map((url) => ({ url })) } },
      { type: "message", content: [{ type: "output_text", text: JSON.stringify(article), annotations: [] }] },
    ],
  });
  const history = (rows: Array<{ continent: string; commissioned?: boolean; title?: string }>) => {
    mocks.from.mockReturnValue({
      select: () => ({ order: () => ({ limit: () => Promise.resolve({ data: rows.map((row) => ({ commissioned: false, title: "Earlier briefing", ...row })), error: null, count: rows.length }) }) }),
    });
  };
  beforeEach(() => vi.clearAllMocks());

  it("publishes the continent after the last successful one and records it as automatic", async () => {
    history([{ continent: "Africa", title: "Can a Mineral Railway Deliver Integration" }]);
    mocks.rpc.mockResolvedValueOnce({ data: 0, error: null }).mockResolvedValueOnce({ data: true, error: null });
    mocks.generate.mockResolvedValue(completed());
    await expect(generateArticle(false)).resolves.toEqual(expect.objectContaining({ continent: "Europe", region: "Europe" }));
    const prompt = mocks.generate.mock.calls[0]?.[0].input as string;
    expect(prompt).toContain("developments in Europe");
    expect(prompt).toContain("Can a Mineral Railway Deliver Integration");
    expect(mocks.rpc).toHaveBeenCalledWith("complete_article_generation", expect.objectContaining({ p_article: expect.objectContaining({ continent: "Europe", commissioned: false }) }));
  });

  it("wraps from Oceania to Africa", async () => {
    history([{ continent: "Oceania" }]);
    mocks.rpc.mockResolvedValueOnce({ data: 0, error: null }).mockResolvedValueOnce({ data: true, error: null });
    mocks.generate.mockResolvedValue(completed());
    await expect(generateArticle(false)).resolves.toEqual(expect.objectContaining({ continent: "Africa" }));
  });

  it("retries the same continent after a failure instead of skipping it", async () => {
    history([{ continent: "Europe" }]);
    mocks.rpc.mockResolvedValue({ data: 0, error: null });
    mocks.generate.mockRejectedValueOnce(new Error("Provider unavailable")).mockResolvedValueOnce({ status: "incomplete", incomplete_details: { reason: "max_output_tokens" }, output: [] });
    await expect(generateArticle(true, true)).rejects.toThrow("Provider unavailable");
    await expect(generateArticle(true, true)).rejects.toThrow("unfinished");
    for (const call of mocks.generate.mock.calls) expect(call[0].input).toContain("developments in Asia");
    expect(mocks.rpc).not.toHaveBeenCalledWith("complete_article_generation", expect.anything());
    expect(mocks.rpc).toHaveBeenCalledWith("fail_article_generation", expect.anything());
  });

  it("marks a commissioned briefing so it does not move the automatic order", async () => {
    history([{ continent: "Africa" }]);
    mocks.rpc.mockResolvedValueOnce({ data: 0, error: null }).mockResolvedValueOnce({ data: true, error: null });
    mocks.generate.mockResolvedValue(completed());
    await generateArticle(true, false, "A named port concession and its financing", "South America");
    expect(mocks.rpc).toHaveBeenCalledWith("complete_article_generation", expect.objectContaining({ p_article: expect.objectContaining({ continent: "South America", commissioned: true }) }));
  });

  it("does not call the provider when another run holds the lease or the briefing is not yet due", async () => {
    history([{ continent: "Africa" }]);
    mocks.rpc.mockResolvedValue({ data: null, error: null });
    await expect(generateArticle(false)).rejects.toThrow("already running");
    await expect(generateArticle(true)).rejects.toThrow("already running");
    expect(mocks.generate).not.toHaveBeenCalled();
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("reports a lost lease instead of a second publication", async () => {
    history([{ continent: "Africa" }]);
    mocks.rpc.mockResolvedValueOnce({ data: 0, error: null }).mockResolvedValueOnce({ data: false, error: null }).mockResolvedValue({ error: null });
    mocks.generate.mockResolvedValue(completed());
    await expect(generateArticle(false)).rejects.toThrow("lock was lost");
    expect(mocks.rpc.mock.calls.filter((call) => call[0] === "complete_article_generation")).toHaveLength(1);
  });
});
