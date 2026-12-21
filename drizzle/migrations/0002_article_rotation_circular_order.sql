ALTER TABLE public.generated_articles ADD COLUMN IF NOT EXISTS commissioned boolean NOT NULL DEFAULT false;

CREATE OR REPLACE FUNCTION public.complete_article_generation(p_token uuid, p_article jsonb) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
 PERFORM 1 FROM public.article_rotation_state WHERE id=1 AND lease_token=p_token FOR UPDATE;
 IF NOT FOUND THEN RETURN false; END IF;
 INSERT INTO public.generated_articles (slug,continent,tag,region,title,summary,body,author,image_url,published_date,commissioned) VALUES (p_article->>'slug',p_article->>'continent',p_article->>'tag',p_article->>'region',p_article->>'title',p_article->>'summary',p_article->'body',p_article->>'author',p_article->>'image_url',p_article->>'published_date',COALESCE((p_article->>'commissioned')::boolean,false));
 UPDATE public.article_rotation_state SET next_index=next_index+1,last_run_at=now(),lease_token=NULL,lease_until=NULL,paused_reason=NULL WHERE id=1;
 RETURN true;
END; $$;

CREATE OR REPLACE FUNCTION public.article_schedule_status() RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
 SELECT jsonb_build_object(
  'last_run_at', s.last_run_at,
  'paused_reason', s.paused_reason,
  'lease_active', (s.lease_until IS NOT NULL AND s.lease_until > now()),
  'jobs', COALESCE((SELECT jsonb_agg(jsonb_build_object('name', j.jobname, 'schedule', j.schedule, 'active', j.active)) FROM cron.job j WHERE j.command ILIKE '%generate-article%'), '[]'::jsonb)
 ) FROM public.article_rotation_state s WHERE s.id = 1;
$$;
REVOKE ALL ON FUNCTION public.article_schedule_status() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.article_schedule_status() TO service_role;