ALTER TABLE public.tournaments ADD COLUMN kind text NOT NULL DEFAULT 'tournament';
ALTER TABLE public.tournaments ADD COLUMN tentative boolean NOT NULL DEFAULT false;
ALTER TABLE public.tournaments ADD CONSTRAINT tournaments_kind_check CHECK (kind IN ('tournament','club_event','outside_event'));