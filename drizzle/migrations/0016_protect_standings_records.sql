DROP POLICY "Public standings" ON public.poy_standings;

CREATE POLICY "Organizers read standings" ON public.poy_standings
  FOR SELECT TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));

REVOKE SELECT ON public.poy_standings FROM anon;

CREATE VIEW public.public_poy_standings WITH (security_barrier = true) AS
  SELECT id, season, player_key, player_name, rank, events_played, points, results, details_available, refreshed_on
  FROM public.poy_standings;

GRANT SELECT ON public.public_poy_standings TO anon, authenticated;
GRANT ALL ON public.public_poy_standings TO service_role;

COMMENT ON VIEW public.public_poy_standings IS 'Explicit public Player of the Year projection for Standings and Members. Base standings records are organizer-only; these fields intentionally expose public club results.';