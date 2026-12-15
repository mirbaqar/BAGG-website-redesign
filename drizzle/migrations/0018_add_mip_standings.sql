CREATE TABLE public.mip_standings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  season integer NOT NULL,
  player_name text NOT NULL,
  start_index numeric(4,1) NOT NULL,
  end_index numeric(4,1) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (season, player_name)
);
GRANT SELECT ON public.mip_standings TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.mip_standings TO authenticated;
GRANT ALL ON public.mip_standings TO service_role;
ALTER TABLE public.mip_standings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read MIP standings" ON public.mip_standings FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Organizers add MIP standings" ON public.mip_standings FOR INSERT TO authenticated WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));
CREATE POLICY "Organizers edit MIP standings" ON public.mip_standings FOR UPDATE TO authenticated USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role))) WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));
CREATE POLICY "Organizers delete MIP standings" ON public.mip_standings FOR DELETE TO authenticated USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));
CREATE TRIGGER mip_standings_set_updated_at BEFORE UPDATE ON public.mip_standings FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

INSERT INTO public.mip_standings (season, player_name, start_index, end_index) VALUES
  (2026, 'Amer Ather', 15.8, 10.4),
  (2026, 'Ali Saeed', 17.0, 12.3),
  (2026, 'Mumtaz Husain', 22.5, 18.3),
  (2026, 'Ajaz Khan', 14.4, 11.7),
  (2026, 'Anwar Hamid', 19.8, 16.8),
  (2026, 'Abid Akbar', 5.2, 3.9),
  (2026, 'Kamran Khan', 6.0, 4.7),
  (2026, 'Bilal Rizvi', 14.2, 12.7),
  (2026, 'Billal Ahmed', 13.1, 11.9),
  (2026, 'Hassan Firzok', 2.9, 2.2),
  (2026, 'Taqi Hasan', 20.2, 18.7),
  (2026, 'Noman Chaudhry', 22.8, 21.2),
  (2026, 'Aamir Faruqui', 11.1, 10.1),
  (2026, 'Ayaz Khan', 14.4, 13.6),
  (2026, 'Ghazzali Majeed', 25.2, 24.2),
  (2026, 'Samir Qureshi', 22.4, 21.5),
  (2026, 'Baqi Khan', 13.5, 12.9),
  (2026, 'Irfan Mehdi', 2.7, 2.4),
  (2026, 'Ahmed Shah', 18.3, 17.8),
  (2026, 'Shaji Durrani', 10.2, 9.9),
  (2026, 'Salman Rashid', 35.0, 34.5),
  (2026, 'Fawaz Habib', 21.4, 21.1),
  (2026, 'Imran Rizvi', 15.2, 15.0),
  (2026, 'Waseem Ahmad', 20.0, 19.9),
  (2026, 'Zubair Abu Bakr', 25.3, 25.3),
  (2026, 'Mir Baqar', 15.5, 15.5),
  (2026, 'Faisal Jeddy', 13.1, 13.1),
  (2026, 'Faraz Hoodbhoy', 35.6, 35.6),
  (2026, 'Yasser Khan', 28.6, 28.7),
  (2026, 'Raheel Merchant', 25.6, 25.8),
  (2026, 'Jawad Tareen', 20.5, 20.7),
  (2026, 'Alley Hasan', 16.8, 17.0),
  (2026, 'Ahsan Baig', 23.8, 24.1),
  (2026, 'Zile Rehman', 16.0, 16.4),
  (2026, 'Zeeshan Khan', 22.7, 23.2),
  (2026, 'Babar Qaisrani', 5.6, 5.9),
  (2026, 'Arif Wahidi', 13.3, 14.1),
  (2026, 'Umair Qayyum', 6.0, 6.6),
  (2026, 'Aamir Akram', 8.9, 9.6),
  (2026, 'Imran Khan', 14.6, 15.5),
  (2026, 'Abid Ali', 26.0, 27.3),
  (2026, 'Abbas Rizvi', 14.0, 14.9),
  (2026, 'Hasan Siraj', 11.9, 12.8),
  (2026, 'Nasir Cochinwala', 17.6, 19.3),
  (2026, 'Ahmer Khan', 8.5, 9.7),
  (2026, 'Zaki Hassan', 25.3, 27.5),
  (2026, 'Zakir Subedar', 12.5, 14.1),
  (2026, 'Ahmed Numaan', 14.2, 16.0),
  (2026, 'Ghufran Ahmed', 24.0, 26.9),
  (2026, 'Usman Qureshi', 14.6, 16.8),
  (2026, 'Atif Kazmi', 8.4, 10.5),
  (2026, 'Khurram Ismail', 4.3, 6.1),
  (2026, 'Faisal Husain', 13.7, 16.8);