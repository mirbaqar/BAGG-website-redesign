import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen, CalendarDays, ExternalLink, Images, MapPin, Megaphone, Trophy } from "lucide-react";

import hero from "@/assets/bagg-group-wide.jpg.asset.json";
import { AlbumCard } from "@/components/album-card";
import { RouteError, RouteNotFound } from "@/components/route-states";
import { Button } from "@/components/ui/button";
import { daysBetween, formatDate, todayPacific } from "@/lib/dates";
import { albumsQuery, honorsQuery, postsQuery, settingsQuery, tournamentsQuery } from "@/lib/queries";
import { nextTournament, pastTournaments, STATUS_LABEL, tournamentStatus } from "@/lib/tournaments";

export const Route = createFileRoute("/")({
  loader: ({ context: { queryClient } }) =>
    Promise.all([
      queryClient.ensureQueryData(settingsQuery),
      queryClient.ensureQueryData(tournamentsQuery),
      queryClient.ensureQueryData(postsQuery),
      queryClient.ensureQueryData(albumsQuery),
      queryClient.ensureQueryData(honorsQuery),
    ]),
  head: () => ({
    meta: [
      { title: "BAGG | Bay Area Golf Group clubhouse" },
      {
        name: "description",
        content:
          "The member clubhouse for Bay Area Golf Group: next tournament, BlueGolf registration, Player of the Year standings, club news and event photos.",
      },
      { property: "og:title", content: "BAGG | Bay Area Golf Group clubhouse" },
      {
        property: "og:description",
        content: "Next tournament, BlueGolf registration, standings, club news and event photos for BAGG members.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function HomePage() {
  const { data: settings } = useSuspenseQuery(settingsQuery);
  const { data: tournaments } = useSuspenseQuery(tournamentsQuery);
  const { data: posts } = useSuspenseQuery(postsQuery);
  const { data: albums } = useSuspenseQuery(albumsQuery);
  const { data: honors } = useSuspenseQuery(honorsQuery);

  const today = todayPacific();
  const next = nextTournament(tournaments, today);
  const lastPlayed = pastTournaments(tournaments, today)[0] ?? null;
  const latestSeason = honors[0]?.season;
  const seasonHonors = honors.filter((h) => h.season === latestSeason);

  const shortcuts = [
    { to: "/tournaments", label: "Full schedule", note: "Dates, courses, registration", icon: CalendarDays },
    { to: "/standings", label: "Standings", note: "Player of the Year points", icon: Trophy },
    { to: "/gallery", label: "Photos & videos", note: "Tournaments and club events", icon: Images },
    { to: "/news", label: "Club news", note: "Announcements and updates", icon: Megaphone },
  ] as const;

  return (
    <div>
      {settings?.announcement ? (
        <div className="bg-gold text-gold-foreground">
          <p className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-2.5 text-sm font-medium">
            <Megaphone className="size-4 shrink-0" aria-hidden="true" />
            <span className="min-w-0">{settings.announcement}</span>
          </p>
        </div>
      ) : null}

      <section className="relative isolate overflow-hidden bg-fairway text-fairway-foreground">
        <img
          src={hero.url}
          alt="BAGG members gathered on the course"
          fetchPriority="high"
          className="absolute inset-0 -z-10 size-full object-cover object-[center_30%]"
        />
        <div className="absolute inset-0 -z-10 bg-linear-to-t from-fairway via-fairway/75 to-fairway/25" />
        <div className="mx-auto max-w-6xl px-4 pb-10 pt-40 sm:pb-14 sm:pt-64">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">NCGA member club · San Francisco Bay Area</p>
          <h1 className="mt-2 max-w-3xl text-4xl font-semibold sm:text-6xl">Bay Area Golf Group</h1>
          <p className="mt-3 max-w-xl text-base text-fairway-foreground/85 sm:text-lg">
            Your clubhouse for tournaments, standings and memories from the course.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4">
        <section aria-labelledby="next-up" className="relative z-10 -mt-6 rounded-2xl border border-border bg-card p-5 shadow-card sm:p-8">
          <p id="next-up" className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            Next tournament
          </p>
          {next ? (
            <div className="mt-3 grid gap-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
              <div className="min-w-0">
                <h2 className="text-2xl font-semibold sm:text-4xl">{next.name}</h2>
                <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground sm:text-base">
                  <span className="flex items-center gap-1.5">
                    <CalendarDays className="size-4 shrink-0" aria-hidden="true" />
                    {formatDate(next.event_date, { weekday: "long", month: "long", day: "numeric" })}
                  </span>
                  {next.course || next.city ? (
                    <span className="flex min-w-0 items-center gap-1.5">
                      <MapPin className="size-4 shrink-0" aria-hidden="true" />
                      <span className="min-w-0">{[next.course, next.city].filter(Boolean).join(", ")}</span>
                    </span>
                  ) : null}
                </p>
                <p className="mt-3 flex flex-wrap gap-2 text-sm">
                  <span className="rounded-full bg-secondary px-3 py-1 font-medium text-secondary-foreground">
                    {STATUS_LABEL[tournamentStatus(next, today)]}
                  </span>
                  {next.event_date > today ? (
                    <span className="rounded-full bg-secondary px-3 py-1 text-secondary-foreground">
                      {daysBetween(today, next.event_date)} days to go
                    </span>
                  ) : null}
                  {next.format ? (
                    <span className="rounded-full bg-secondary px-3 py-1 text-secondary-foreground">{next.format}</span>
                  ) : null}
                  {next.registration_deadline ? (
                    <span className="rounded-full bg-secondary px-3 py-1 text-secondary-foreground">
                      Register by {formatDate(next.registration_deadline, { month: "short", day: "numeric" })}
                    </span>
                  ) : null}
                </p>
              </div>
              <div className="flex flex-col gap-2 sm:items-end">
                {next.bluegolf_url ? (
                  <Button asChild size="lg" className="bg-gold text-gold-foreground hover:bg-gold/90">
                    <a href={next.bluegolf_url} target="_blank" rel="noreferrer">
                      {tournamentStatus(next, today) === "registration_open"
                        ? "Register on BlueGolf"
                        : tournamentStatus(next, today) === "today"
                          ? "Live scoring on BlueGolf"
                          : "View on BlueGolf"}
                      <ExternalLink aria-hidden="true" />
                    </a>
                  </Button>
                ) : null}
                <Button asChild variant="outline" size="lg">
                  <Link to="/tournaments">Full schedule</Link>
                </Button>
              </div>
            </div>
          ) : (
            <div className="mt-3 grid gap-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
              <div className="min-w-0">
                <h2 className="text-2xl font-semibold sm:text-3xl">Next season's schedule is coming soon</h2>
                <p className="mt-2 text-muted-foreground">
                  Tournament dates will appear here as soon as they are announced.
                </p>
              </div>
              <Button asChild variant="outline" size="lg">
                <Link to="/standings">See season standings</Link>
              </Button>
            </div>
          )}
        </section>

        <nav aria-label="Member shortcuts" className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {shortcuts.map((s) => (
            <Link
              key={s.to}
              to={s.to}
              className="group rounded-2xl border border-border bg-card p-4 transition-colors hover:border-primary/40 hover:bg-secondary"
            >
              <s.icon className="size-6 text-primary" aria-hidden="true" />
              <p className="mt-3 font-semibold">{s.label}</p>
              <p className="text-sm text-muted-foreground">{s.note}</p>
            </Link>
          ))}
        </nav>

        <section className="mt-16">
          <SectionHeading title="Photos & videos" to="/gallery" linkLabel="All albums" />
          {albums.length > 0 ? (
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {albums.slice(0, 3).map((album) => (
                <AlbumCard key={album.id} album={album} />
              ))}
            </div>
          ) : (
            <p className="mt-4 text-muted-foreground">Albums from tournaments and club events will appear here.</p>
          )}
        </section>

        {lastPlayed ? (
          <section className="mt-16">
            <SectionHeading title="Latest tournament" to="/tournaments" linkLabel="All results" />
            <div className="mt-5 overflow-hidden rounded-2xl border border-border bg-card shadow-card md:grid md:grid-cols-2">
              {lastPlayed.cover_image ? (
                <img src={lastPlayed.cover_image} alt="" loading="lazy" className="aspect-[4/3] size-full object-cover" />
              ) : null}
              <div className={lastPlayed.cover_image ? "p-6" : "p-6 md:col-span-2"}>
                <p className="text-sm text-muted-foreground">{formatDate(lastPlayed.event_date)}</p>
                <h3 className="mt-1 text-2xl font-semibold">{lastPlayed.name}</h3>
                {lastPlayed.winners ? (
                  <p className="mt-3 flex gap-2 rounded-xl bg-accent px-3 py-2 text-sm text-accent-foreground">
                    <Trophy className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                    <span className="min-w-0 whitespace-pre-line">{lastPlayed.winners}</span>
                  </p>
                ) : null}
                {lastPlayed.recap ? <p className="mt-3 whitespace-pre-line text-foreground/80">{lastPlayed.recap}</p> : null}
                {(lastPlayed.results_url ?? lastPlayed.bluegolf_url) ? (
                  <Button asChild variant="outline" className="mt-5">
                    <a href={lastPlayed.results_url ?? lastPlayed.bluegolf_url ?? ""} target="_blank" rel="noreferrer">
                      Full results on BlueGolf
                      <ExternalLink aria-hidden="true" />
                    </a>
                  </Button>
                ) : null}
              </div>
            </div>
          </section>
        ) : null}

        <div className="mt-16 grid gap-12 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <section>
            <SectionHeading title="Club news" to="/news" linkLabel="All news" />
            {posts.length > 0 ? (
              <ul className="mt-5 divide-y divide-border rounded-2xl border border-border bg-card">
                {posts.slice(0, 3).map((post) => (
                  <li key={post.id} className="p-5">
                    <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      {formatDate(post.published_on, { month: "long", day: "numeric", year: "numeric" })}
                      {post.pinned ? " · Pinned" : ""}
                    </p>
                    <h3 className="mt-1 text-lg font-semibold">{post.title}</h3>
                    <p className="mt-1 line-clamp-3 whitespace-pre-line text-sm text-foreground/80">{post.body}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-muted-foreground">No announcements yet.</p>
            )}
          </section>

          {seasonHonors.length > 0 ? (
            <section>
              <h2 className="text-2xl font-semibold sm:text-3xl">{latestSeason} season honors</h2>
              <ul className="mt-5 space-y-3">
                {seasonHonors.map((h) => (
                  <li key={h.id} className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4">
                    {h.photo ? (
                      <img src={h.photo} alt="" loading="lazy" className="size-16 shrink-0 rounded-full object-cover object-top ring-2 ring-gold" />
                    ) : (
                      <span className="grid size-16 shrink-0 place-items-center rounded-full bg-secondary">
                        <Trophy className="size-6 text-primary" aria-hidden="true" />
                      </span>
                    )}
                    <div className="min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{h.award}</p>
                      <p className="truncate font-display text-xl font-semibold">{h.winner_name}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>

        <section className="mt-16 rounded-2xl bg-secondary p-6 sm:p-10">
          <div className="grid gap-6 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
            <div className="min-w-0">
              <h2 className="text-2xl font-semibold sm:text-3xl">About BAGG</h2>
              <p className="mt-2 max-w-2xl text-foreground/80">
                Bay Area Golf Group is an amateur golf club based in the San Francisco Bay Area. We are a
                registered NCGA club and organize tournaments among our members throughout the year.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button asChild>
                <Link to="/about">About the club</Link>
              </Button>
              {settings?.handbook_url ? (
                <Button asChild variant="outline">
                  <a href={settings.handbook_url} target="_blank" rel="noreferrer">
                    <BookOpen aria-hidden="true" />
                    Club handbook
                  </a>
                </Button>
              ) : null}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

function SectionHeading({ title, to, linkLabel }: { title: string; to: "/gallery" | "/tournaments" | "/news"; linkLabel: string }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3">
      <h2 className="truncate text-2xl font-semibold sm:text-3xl">{title}</h2>
      <Link to={to} className="flex shrink-0 items-center gap-1 text-sm font-medium text-primary hover:underline">
        {linkLabel}
        <ArrowRight className="size-4" aria-hidden="true" />
      </Link>
    </div>
  );
}
