import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { generateResponse, GatewayError } from "@lovable.dev/ai-gateway";
import { z } from "zod";
import { ResearchGenerationError, parseResearchArticle, requireCompletedResearch, researchArticleResponseSchema, researchPrompt } from "./article-research";
import { REGIONAL_FOCUSES, ROTATION_HISTORY_LIMIT, describeSchedule, leadStyleFor, selectNextFocus, type Continent } from "./article-rotation";

export { REGIONAL_FOCUSES } from "./article-rotation";

const scheduleStatusSchema = z.object({
  last_run_at: z.string().nullable(),
  paused_reason: z.string().nullable(),
  lease_active: z.boolean(),
  jobs: z.array(z.object({ name: z.string().nullable(), schedule: z.string(), active: z.boolean() })),
});

function slugify(title: string) {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80)
    .replace(/^-|-$/g, "");
}

function formatDate(d: Date) {
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export async function readArticleSchedule() {
  const [{ data: status, error: statusError }, { data: rows, error: rowsError }] = await Promise.all([
    supabaseAdmin.rpc("article_schedule_status"),
    supabaseAdmin.from("generated_articles").select("continent, commissioned").order("created_at", { ascending: false }).limit(ROTATION_HISTORY_LIMIT),
  ]);
  if (statusError) throw statusError;
  if (rowsError) throw rowsError;
  const parsed = scheduleStatusSchema.parse(status);
  const schedule = describeSchedule({ lastRunAt: parsed.last_run_at, pausedReason: parsed.paused_reason, leaseActive: parsed.lease_active }, rows ?? [], new Date());
  const jobs = parsed.jobs.filter((job) => job.active);
  return { ...schedule, pausedReason: parsed.paused_reason, activeJobs: jobs.length, checkSchedule: jobs[0]?.schedule ?? null };
}

export async function generateArticle(manual = true, resume = false, commissionedTopic?: string, commissionedContinent?: Continent) {
  const topic = commissionedTopic?.trim();
  const commissionedPick = topic ? REGIONAL_FOCUSES.find((focus) => focus.continent === commissionedContinent) : undefined;
  if (topic && !commissionedPick) throw new Error("Choose a continent for the commissioned topic before generating an article");
  const token = crypto.randomUUID();
  const { data: claimed, error } = await supabaseAdmin.rpc("claim_article_generation", { p_token: token, p_manual: manual, p_resume: resume });
  if (error) throw error;
  if (claimed === null) throw new Error("Article generation is paused, already running, or not yet due");

  try {
    const { data: recentRows, error: recentError, count } = await supabaseAdmin
      .from("generated_articles")
      .select("continent, commissioned, title", { count: "exact" })
      .order("created_at", { ascending: false })
      .limit(ROTATION_HISTORY_LIMIT);
    if (recentError) throw recentError;
    const history = recentRows ?? [];

    // Commissioned briefings use the chosen continent and leave the automatic order untouched.
    const pick = commissionedPick ?? selectNextFocus(history);
    const focus = topic ? `the commissioned topic: ${topic}. Keep the analysis within ${pick.continent}; do not substitute the automatic rotation topic` : pick.focus;
    const prompt = researchPrompt(pick.continent, focus, new Date().toISOString().slice(0, 10), {
      leadStyle: leadStyleFor(count ?? history.length),
      recentTitles: history.slice(0, 6).map((row) => row.title),
    });
    const response = await generateResponse({
      model: "openai/gpt-6-astra",
      input: prompt,
      tools: [{ type: "web_search", search_context_size: "high" }],
      max_tool_calls: 10,
      include: ["web_search_call.action.sources"],
      text: { format: { type: "json_schema", name: "research_article", strict: true, schema: z.toJSONSchema(researchArticleResponseSchema) } },
    });
    const researchedUrls = new Set<string>();
    let text = "";
    let refused = false;
    for (const item of response.output) {
      if (item.type === "web_search_call" && item.action) {
        if (item.action.type === "search") item.action.sources?.forEach((s) => researchedUrls.add(s.url));
        if ((item.action.type === "open_page" || item.action.type === "find_in_page") && item.action.url) researchedUrls.add(item.action.url);
      }
      if (item.type === "message") for (const part of item.content) {
        if (part.type === "refusal") refused = true;
        if (part.type === "output_text") {
          text += part.text;
          for (const annotation of part.annotations) if (annotation.type === "url_citation") researchedUrls.add(annotation.url);
        }
      }
    }
    requireCompletedResearch(response.status, response.incomplete_details?.reason, refused);
    const article = parseResearchArticle(text, researchedUrls);
    const slug = `${slugify(article.title)}-${token.slice(0, 8)}`;
    const { data: completed, error: completeError } = await supabaseAdmin.rpc("complete_article_generation", {
      p_token: token,
      p_article: {
        slug, continent: pick.continent, tag: pick.tag, region: pick.region,
        title: article.title, summary: article.summary,
        body: [...article.body, "Sources and references", ...article.sources.map((s, i) => `[${i + 1}] ${s.title} - ${s.url}`)],
        author: "Veritas Global Advisory Research Desk", image_url: pick.image,
        published_date: formatDate(new Date()), commissioned: Boolean(topic),
      },
    });
    if (completeError) throw completeError;
    if (!completed) throw new Error("Research publication lock was lost");
    return { slug, region: pick.region, continent: pick.continent, title: article.title };
  } catch (err) {
    const reason = err instanceof ResearchGenerationError ? err.message : err instanceof GatewayError ? `Research generation paused: ${err.code}` : "Research generation needs review before another attempt";
    const { error: releaseError } = await supabaseAdmin.rpc("fail_article_generation", { p_token: token, p_reason: reason });
    if (releaseError) console.error("Could not record article generation pause", releaseError);
    throw err;
  }
}
