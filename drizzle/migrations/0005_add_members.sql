CREATE TABLE public.members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  first_name text NOT NULL,
  last_name text NOT NULL,
  handicap_id text NOT NULL DEFAULT '',
  handicap_index numeric,
  index_updated text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  mobile text NOT NULL DEFAULT '',
  player_key text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX members_email_idx ON public.members (lower(email));
CREATE INDEX members_player_key_idx ON public.members (player_key);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.members TO authenticated;
GRANT ALL ON public.members TO service_role;
ALTER TABLE public.members ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.is_club_member()
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  select exists (
    select 1
    from auth.users u
    join public.members m on lower(m.email) = lower(u.email)
    where u.id = auth.uid() and u.email_confirmed_at is not null and m.email <> ''
  )
$$;
REVOKE ALL ON FUNCTION public.is_club_member() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_club_member() TO authenticated, service_role;

CREATE POLICY "Members and organizers read roster" ON public.members FOR SELECT TO authenticated
  USING ((SELECT public.is_club_member()) OR (SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));
CREATE POLICY "Organizers add members" ON public.members FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));
CREATE POLICY "Organizers edit members" ON public.members FOR UPDATE TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)))
  WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));
CREATE POLICY "Organizers delete members" ON public.members FOR DELETE TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));

CREATE VIEW public.public_members WITH (security_barrier = true) AS
  SELECT id, first_name, last_name, handicap_index, index_updated, player_key FROM public.members;
GRANT SELECT ON public.public_members TO anon, authenticated;
GRANT ALL ON public.public_members TO service_role;