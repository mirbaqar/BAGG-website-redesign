ALTER TABLE public.members ADD COLUMN photo text;

CREATE OR REPLACE VIEW public.public_members WITH (security_barrier = true) AS
SELECT id, first_name, last_name, handicap_index, index_updated, player_key, photo FROM public.members;

CREATE OR REPLACE FUNCTION public.published_media_paths(requested_paths text[]) RETURNS TABLE(path text) LANGUAGE sql STABLE SECURITY INVOKER SET search_path = public AS $$
SELECT src AS path FROM public.media_items WHERE cardinality(requested_paths)<=100 AND src=ANY(requested_paths)
UNION SELECT cover_image FROM public.albums WHERE cardinality(requested_paths)<=100 AND cover_image=ANY(requested_paths)
UNION SELECT cover_image FROM public.tournaments WHERE cardinality(requested_paths)<=100 AND cover_image=ANY(requested_paths)
UNION SELECT photo FROM public.public_honors WHERE cardinality(requested_paths)<=100 AND photo=ANY(requested_paths)
UNION SELECT photo FROM public.public_members WHERE cardinality(requested_paths)<=100 AND photo=ANY(requested_paths)
$$;