import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { BookOpen, CalendarDays, ExternalLink, Images, MapPin, Megaphone, Trophy } from "lucide-react";

import hero from "@/assets/bagg-group-wide.jpg.asset.json";
import { CourseLogo } from "@/components/course-logo";
import { RouteError, RouteNotFound } from "@/components/route-states";
import { Button } from "@/components/ui/button";
import { daysBetween, formatDate, todayPacific } from "@/lib/dates";
import { postsQuery, settingsQuery, tournamentsQuery } from "@/lib/queries";
import { nextTournament, STATUS_LABEL, tournamentStatus } from "@/lib/tournaments";

export const Route = createFileRoute("/")({
  loader: ({ context: { queryClient } }) =>
    Promise.all([
      queryClient.ensureQueryData(settingsQuery),
      queryClient.ensureQueryData(tournamentsQuery),
      queryClient.ensureQueryData(postsQuery),
    ]),
  head: () => ({
    meta: [
      { title: "BAGG | Bay Area Golf Group clubhouse" },
      {
        name: "description",
        content:
          "Bay Area Golf Group: old and new friends playing golf together with a little competitive spirit and a lifetime of memories.",
      },
      { property: "og:title", content: "BAGG | Bay Area Golf Group clubhouse" },
      {
        property: "og:description",
        content: "Old and new friends playing golf together with a little competitive spirit and a lifetime of memories.",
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

  const today = todayPacific();
  const next = nextTournament(tournaments, today);

  const shortcuts = [
    { to: "/tournaments", label: "Full schedule", note: "Dates, courses, registration", icon: CalendarDays },
    { to: "/standings", label: "Standings", note: "Player of the Year points", icon: Trophy },
    { to: "/gallery", label: "Photos & videos", note: "Tournaments and club events", icon: Images },
    { to: "/guidelines", label: "Club guidelines", note: "Handbook, rules and bylaws", icon: BookOpen },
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

      <section aria-label="BAGG club introduction" className="relative isolate h-[300px] overflow-hidden bg-fairway text-fairway-foreground sm:h-[320px]">
        <img
          src={hero.url}
          alt="BAGG members gathered on the course"
          fetchPriority="high"
          width={2000}
          height={646}
          className="absolute inset-0 -z-10 size-full object-contain object-top sm:object-cover sm:object-[center_30%]"
        />
        <div className="absolute inset-x-0 bottom-0 bg-fairway/90">
          <div className="mx-auto max-w-6xl px-4 pb-9 pt-4 sm:pb-10">
            <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-gold sm:text-xs">NCGA member club · San Francisco Bay Area</p>
            <h1 className="mt-1 text-3xl font-semibold sm:text-4xl">Bay Area Golf Group</h1>
            <p className="mt-2 max-w-4xl text-sm leading-relaxed text-fairway-foreground sm:text-base">
              Old and new friends playing golf together with a little competitive spirit and a lifetime of memories.
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4">
        <section aria-labelledby="announcements" className="relative z-10 -mt-6 rounded-2xl border border-border bg-card p-5 shadow-card sm:p-8">
          <h2 id="announcements" className="text-2xl font-semibold sm:text-3xl">Announcements</h2>
          {posts.length > 0 ? (
            <ul className="mt-5 divide-y divide-border rounded-2xl border border-border bg-card">
              {posts.slice(0, 5).map((post) => (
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

        <section aria-labelledby="next-up" className="mt-6 rounded-2xl border border-border bg-card p-5 shadow-card sm:p-8">
          <p id="next-up" className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            Next tournament
          </p>
          {next ? (
            <div className="mt-3 grid gap-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
              <div className="min-w-0">
                <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 sm:flex">
                  {next.course ? <CourseLogo course={next.course} className="order-last h-16 w-24 sm:order-first" /> : null}
                  <h2 className="min-w-0 text-2xl font-semibold sm:text-4xl">{next.name}</h2>
                </div>
                <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground sm:text-base">
                  <span className="flex items-center gap-1.5">
                    <CalendarDays className="size-4 shrink-0" aria-hidden="true" />
                    {formatDate(next.event_date, { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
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
                  {next.tentative ? (
                    <span className="rounded-full border border-gold/60 bg-gold/10 px-3 py-1 font-medium">Tentative</span>
                  ) : null}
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
                ) : (
                  <div data-testid="registration-slot" className="rounded-md border border-dashed border-border px-4 py-3 text-sm sm:max-w-64 sm:text-right">
                    <p className="font-semibold">Registration not open yet</p>
                    <p className="text-muted-foreground">The BlueGolf registration link will appear here when it opens.</p>
                  </div>
                )}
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

        <section className="mt-16 rounded-2xl bg-secondary p-6 sm:p-10">
          <div className="grid gap-6 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
            <div className="min-w-0">
              <h2 className="text-2xl font-semibold sm:text-3xl">About BAGG</h2>
              <p className="mt-2 max-w-2xl text-foreground/80">
                We’re old and new friends brought together by a love of golf, a little competitive spirit,
                and memories that last a lifetime. Based in the San Francisco Bay Area, BAGG is a registered
                NCGA club with tournaments throughout the year.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button asChild>
                <Link to="/about">About the club</Link>
              </Button>
              <Button asChild variant="outline">
                <Link to="/guidelines">
                  <BookOpen aria-hidden="true" />
                  Club guidelines
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

