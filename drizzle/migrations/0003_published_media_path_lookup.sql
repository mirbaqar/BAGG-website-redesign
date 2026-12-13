CREATE FUNCTION public.published_media_paths(requested_paths text[]) RETURNS TABLE(path text) LANGUAGE sql STABLE SECURITY INVOKER SET search_path = public AS $$
SELECT src AS path FROM public.media_items WHERE cardinality(requested_paths)<=100 AND src=ANY(requested_paths)
UNION SELECT cover_image FROM public.albums WHERE cardinality(requested_paths)<=100 AND cover_image=ANY(requested_paths)
UNION SELECT cover_image FROM public.tournaments WHERE cardinality(requested_paths)<=100 AND cover_image=ANY(requested_paths)
UNION SELECT photo FROM public.public_honors WHERE cardinality(requested_paths)<=100 AND photo=ANY(requested_paths)
$$;
REVOKE EXECUTE ON FUNCTION public.published_media_paths(text[]) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.published_media_paths(text[]) TO anon, authenticated, service_role;