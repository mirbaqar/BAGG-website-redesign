CREATE TABLE public.poy_standings (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 season integer NOT NULL,
 player_key text NOT NULL,
 player_name text NOT NULL,
 rank integer NOT NULL DEFAULT 0,
 events_played integer NOT NULL DEFAULT 0,
 points numeric NOT NULL DEFAULT 0,
 results text NOT NULL DEFAULT '',
 details_available boolean NOT NULL DEFAULT false,
 refreshed_on date NOT NULL DEFAULT CURRENT_DATE,
 UNIQUE (season, player_key)
);
CREATE INDEX poy_standings_season_rank_idx ON public.poy_standings (season DESC, rank);
GRANT SELECT ON public.poy_standings TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.poy_standings TO authenticated;
GRANT ALL ON public.poy_standings TO service_role;
ALTER TABLE public.poy_standings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public standings" ON public.poy_standings FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Organizers add standings" ON public.poy_standings FOR INSERT TO authenticated WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Organizers edit standings" ON public.poy_standings FOR UPDATE TO authenticated USING ((select public.has_role((select auth.uid()), 'admin'))) WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Organizers delete standings" ON public.poy_standings FOR DELETE TO authenticated USING ((select public.has_role((select auth.uid()), 'admin')));