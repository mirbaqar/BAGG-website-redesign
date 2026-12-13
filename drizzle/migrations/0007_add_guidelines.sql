CREATE TABLE public.guidelines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  document text NOT NULL CHECK (document IN ('handbook', 'bylaws')),
  reference text NOT NULL DEFAULT '',
  topic text NOT NULL DEFAULT '',
  title text NOT NULL,
  body text NOT NULL DEFAULT '',
  keywords text NOT NULL DEFAULT '',
  quick_answer text NOT NULL DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX guidelines_order_idx ON public.guidelines (document, sort_order);
GRANT SELECT ON public.guidelines TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.guidelines TO authenticated;
GRANT ALL ON public.guidelines TO service_role;
ALTER TABLE public.guidelines ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read guidelines" ON public.guidelines FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Organizers add guidelines" ON public.guidelines FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Organizers edit guidelines" ON public.guidelines FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Organizers delete guidelines" ON public.guidelines FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));