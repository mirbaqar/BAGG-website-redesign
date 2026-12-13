create type public.app_role as enum ('admin', 'user');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

create policy "Users read own roles" on public.user_roles for select to authenticated
  using (user_id = (select auth.uid()));

create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = public as $$
begin
  new.updated_at = now();
  return new;
end $$;

create table public.organizer_emails (
  email text primary key,
  added_at timestamptz not null default now()
);
grant select, insert, delete on public.organizer_emails to authenticated;
grant all on public.organizer_emails to service_role;
alter table public.organizer_emails enable row level security;
create policy "Organizers read organizer list" on public.organizer_emails for select to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Organizers add organizers" on public.organizer_emails for insert to authenticated
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Organizers remove organizers" on public.organizer_emails for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));

create table public.tournaments (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  course text not null default '',
  city text not null default '',
  event_date date not null,
  format text not null default '',
  details text not null default '',
  registration_deadline date,
  bluegolf_url text,
  results_url text,
  cover_image text,
  winners text not null default '',
  recap text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index tournaments_event_date_idx on public.tournaments (event_date);
create trigger tournaments_updated_at before update on public.tournaments
  for each row execute function public.set_updated_at();

create table public.posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null default '',
  pinned boolean not null default false,
  published_on date not null default current_date,
  created_at timestamptz not null default now()
);
create index posts_published_on_idx on public.posts (published_on desc);

create table public.albums (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null default 'tournament',
  event_date date,
  description text not null default '',
  cover_image text,
  external_url text,
  tournament_id uuid references public.tournaments(id) on delete set null,
  created_at timestamptz not null default now()
);
create index albums_tournament_id_idx on public.albums (tournament_id);
create index albums_event_date_idx on public.albums (event_date desc);

create table public.media_items (
  id uuid primary key default gen_random_uuid(),
  album_id uuid not null references public.albums(id) on delete cascade,
  kind text not null default 'photo',
  src text not null,
  caption text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
create index media_items_album_id_idx on public.media_items (album_id, sort_order, created_at);

create table public.honors (
  id uuid primary key default gen_random_uuid(),
  season integer not null,
  award text not null,
  winner_name text not null,
  photo text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
create index honors_season_idx on public.honors (season desc, sort_order);

create table public.site_settings (
  id boolean primary key default true check (id),
  bluegolf_standings_url text,
  bluegolf_schedule_url text,
  embed_bluegolf boolean not null default true,
  join_url text,
  handbook_url text,
  contact_email text,
  announcement text not null default '',
  updated_at timestamptz not null default now()
);
create trigger site_settings_updated_at before update on public.site_settings
  for each row execute function public.set_updated_at();

grant select on public.tournaments, public.posts, public.albums, public.media_items, public.honors, public.site_settings to anon;
grant select, insert, update, delete on public.tournaments, public.posts, public.albums, public.media_items, public.honors, public.site_settings to authenticated;
grant all on public.tournaments, public.posts, public.albums, public.media_items, public.honors, public.site_settings to service_role;

do $$
declare t text;
begin
  foreach t in array array['tournaments','posts','albums','media_items','honors','site_settings'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "Visitors can view" on public.%I for select to anon using (true)', t);
    execute format('create policy "Signed-in users can view" on public.%I for select to authenticated using (true)', t);
    execute format('create policy "Organizers can add" on public.%I for insert to authenticated with check ((select public.has_role((select auth.uid()), ''admin'')))', t);
    execute format('create policy "Organizers can edit" on public.%I for update to authenticated using ((select public.has_role((select auth.uid()), ''admin''))) with check ((select public.has_role((select auth.uid()), ''admin'')))', t);
    execute format('create policy "Organizers can delete" on public.%I for delete to authenticated using ((select public.has_role((select auth.uid()), ''admin'')))', t);
  end loop;
end $$;

-- Organizer role follows the organizer list, only for confirmed email addresses.
create or replace function public.grant_organizer_on_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  begin
    if new.email_confirmed_at is not null and exists (
      select 1 from public.organizer_emails where lower(email) = lower(new.email)
    ) then
      insert into public.user_roles (user_id, role) values (new.id, 'admin')
      on conflict (user_id, role) do nothing;
    end if;
  exception when others then
    raise warning 'grant_organizer_on_user failed: %', sqlerrm;
  end;
  return new;
end $$;
revoke execute on function public.grant_organizer_on_user() from public, anon, authenticated;

create trigger grant_organizer_after_user_change
  after insert or update of email_confirmed_at, email on auth.users
  for each row execute function public.grant_organizer_on_user();

create or replace function public.sync_organizer_email()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    insert into public.user_roles (user_id, role)
    select u.id, 'admin' from auth.users u
    where lower(u.email) = lower(new.email) and u.email_confirmed_at is not null
    on conflict (user_id, role) do nothing;
    return new;
  else
    delete from public.user_roles r using auth.users u
    where r.user_id = u.id and r.role = 'admin' and lower(u.email) = lower(old.email);
    return old;
  end if;
end $$;
revoke execute on function public.sync_organizer_email() from public, anon, authenticated;

create trigger organizer_emails_sync
  after insert or delete on public.organizer_emails
  for each row execute function public.sync_organizer_email();

-- Photo and video files
create policy "Anyone can view club media" on storage.objects for select to anon, authenticated
  using (bucket_id = 'club-media');
create policy "Organizers upload club media" on storage.objects for insert to authenticated
  with check (bucket_id = 'club-media' and (select public.has_role((select auth.uid()), 'admin')));
create policy "Organizers update club media" on storage.objects for update to authenticated
  using (bucket_id = 'club-media' and (select public.has_role((select auth.uid()), 'admin')))
  with check (bucket_id = 'club-media' and (select public.has_role((select auth.uid()), 'admin')));
create policy "Organizers delete club media" on storage.objects for delete to authenticated
  using (bucket_id = 'club-media' and (select public.has_role((select auth.uid()), 'admin')));

-- Starting content
insert into public.site_settings (id, bluegolf_standings_url, embed_bluegolf, join_url, handbook_url)
values (true,
  'https://ncgaclub.bluegolf.com/bluegolfw/ncgaclubbayareaggroup25/poy/playeroftheyearpoy/index.htm',
  true,
  'https://www.bagg.rocks/newmember',
  'https://www.bagg.rocks/handbook');

insert into public.honors (season, award, winner_name, photo, sort_order) values
  (2026, 'Player of the Year', 'Nasir Cochinwala', '/__l5e/assets-v1/4755b2e3-029b-4e36-acff-b54cfd579592/winner-nasir-cochinwala.jpg', 1),
  (2026, 'Most Improved Player', 'Atif Kazmi', '/__l5e/assets-v1/751b9aa9-5a0f-4a07-93a0-33966304f840/winner-atif-kazmi.jpg', 2);

insert into public.posts (title, body, pinned) values
  ('Welcome to the new BAGG website',
   'Our club website has a new home built for members: find the next tournament, register through BlueGolf, check Player of the Year standings, and browse photos from our events, all from your phone.',
   true);

insert into public.albums (id, title, category, description, cover_image) values
  ('00000000-0000-0000-0000-0000000000a1', 'BAGG group photos', 'club_event', 'The group out on the course.',
   '/__l5e/assets-v1/15759b68-1357-4fe6-b6cc-01afa99d41c3/bagg-group-wide.jpg');
insert into public.media_items (album_id, kind, src, sort_order) values
  ('00000000-0000-0000-0000-0000000000a1', 'photo', '/__l5e/assets-v1/15759b68-1357-4fe6-b6cc-01afa99d41c3/bagg-group-wide.jpg', 1),
  ('00000000-0000-0000-0000-0000000000a1', 'photo', '/__l5e/assets-v1/41c715c9-30fb-474d-a47f-a5037942d831/bagg-group-carts.jpg', 2);
