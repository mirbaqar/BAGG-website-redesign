import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, History } from "lucide-react";

import { BlueGolfEmbed } from "@/components/bluegolf-embed";
import { RouteError, RouteNotFound } from "@/components/route-states";
import { PageIntro } from "@/components/site-chrome";
import { TournamentCard } from "@/components/tournament-card";
import { scheduleSeasons, scheduleUrl } from "@/lib/bluegolf";
import { formatDate, todayPacific } from "@/lib/dates";
import { albumsQuery, settingsQuery, tournamentsQuery } from "@/lib/queries";

export const Route = createFileRoute("/tournaments")({
  validateSearch: (search: Record<string, unknown>): { season?: number } => {
    const season = Number(search["season"]);
    return Number.isInteger(season) && season > 2000 ? { season } : {};
  },
  loader: ({ context: { queryClient } }) =>
    Promise.all([
      queryClient.ensureQueryData(settingsQuery),
      queryClient.ensureQueryData(tournamentsQuery),
      queryClient.ensureQueryData(albumsQuery),
    ]),
  head: () => ({
    meta: [
      { title: "Tournaments & schedule | BAGG" },
      { name: "description", content: "BAGG tournament schedule: dates, courses, formats, BlueGolf registration, live scoring and results." },
      { property: "og:title", content: "Tournaments & schedule | BAGG" },
      { property: "og:description", content: "Dates, courses, BlueGolf registration, live scoring and results for BAGG tournaments." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: TournamentsPage,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function TournamentsPage() {
  const { data: settings } = useSuspenseQuery(settingsQuery);
  const { data: tournaments } = useSuspenseQuery(tournamentsQuery);
  const { data: albums } = useSuspenseQuery(albumsQuery);
  const { season: requested } = Route.useSearch();
  const today = todayPacific();
  const albumFor = (id: string) => albums.find((a) => a.tournament_id === id)?.id;
  const currentYear = Number(today.slice(0, 4));
  const yearOf = (date: string) => Number(date.slice(0, 4));
  const seasons = scheduleSeasons(currentYear, tournaments.map((t) => yearOf(t.event_date)));
  const seasonUrl = settings?.bluegolf_schedule_url || scheduleUrl(currentYear);
  // The season of the next entry on the calendar; with nothing ahead, the latest season with results.
  const byDate = [...tournaments].sort((a, b) => a.event_date.localeCompare(b.event_date));
  const nextUp = byDate.find((t) => t.event_date >= today);
  const defaultSeason = nextUp ? yearOf(nextUp.event_date) : yearOf(byDate.at(-1)?.event_date ?? String(currentYear));
  const season = seasons.find((year) => year === requested) ?? seasons.find((year) => year === defaultSeason) ?? currentYear;
  const seasonEvents = byDate.filter((t) => yearOf(t.event_date) === season);
  const upcomingSeason = seasonEvents.some((t) => t.event_date >= today);
  const tentativeSeason = seasonEvents.some((t) => t.tentative && t.event_date >= today);
  const lastUpdated = tournaments.map((t) => t.updated_at).sort().at(-1);

  return (
    <div>
      <PageIntro eyebrow="Schedule" title="Tournaments">
        Register, follow live scoring and see results. Registration and scoring run on BlueGolf.
      </PageIntro>
      <div className="mx-auto max-w-4xl space-y-12 px-4 py-10">
        <section id="season-schedule" className="scroll-mt-24">
          <h2 className="text-2xl font-semibold">Season schedule & results</h2>
          <div className="mt-4 flex flex-wrap items-center gap-2">
          <nav aria-label="Tournament season" className="flex flex-wrap gap-2">
            {seasons.map((year) => {
              const active = year === season;
              return (
                <Link
                  key={year}
                  to="/tournaments"
                  search={year === defaultSeason ? {} : { season: year }}
                  hash="season-schedule"
                  replace
                  resetScroll={false}
                  activeOptions={{ exact: true }}
                  aria-current={active ? "page" : undefined}
                  className={
                    active
                      ? "rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
                      : "rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-foreground hover:bg-muted"
                  }
                >
                  {year}
                </Link>
              );
            })}
          </nav>
            <Link
              to="/past-tournaments"
              className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-border px-4 py-2 text-sm font-medium text-primary hover:bg-muted"
            >
              <History className="size-4" aria-hidden="true" />
              Past Tournaments & Winners
            </Link>
          </div>
          {tentativeSeason ? (
            <p className="mt-4 rounded-xl border border-gold/50 bg-gold/10 px-4 py-3 text-sm text-foreground/85">
              The {season} calendar is tentative: dates, courses and tee times may still change. A Register
              button appears on each tournament as soon as its registration opens on BlueGolf.
            </p>
          ) : null}
          {seasonEvents.length > 0 ? (
            <div className={upcomingSeason ? "mt-4 space-y-4" : "mt-4 space-y-2.5"}>
              {seasonEvents.map((t) => (
                <TournamentCard key={t.id} tournament={t} today={today} albumId={albumFor(t.id)} />
              ))}
            </div>
          ) : (
            <p className="mt-4 rounded-2xl border border-dashed border-border bg-card p-6 text-sm text-muted-foreground">
              Nothing is on the {season} calendar yet. Dates will appear here as soon as they are announced.
            </p>
          )}
          {lastUpdated ? (
            <p className="mt-3 text-xs text-muted-foreground">
              Schedule last updated {formatDate(lastUpdated, { month: "long", day: "numeric", year: "numeric" })}
            </p>
          ) : null}
          {season <= currentYear ? (
          <div className="mt-4">
            <BlueGolfEmbed
              url={season === currentYear ? seasonUrl : scheduleUrl(season)}
              title={`${season} schedule`}
              embed={season === currentYear && (settings?.embed_bluegolf ?? false)}
              highlight
              description="Registration, pairings, tee sheets and live scorecards."
            />
          </div>
          ) : null}
        </section>

        <section aria-labelledby="past-winners-link">
          <Link
            to="/past-tournaments"
            className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 rounded-2xl border border-border bg-card p-5 shadow-card transition-colors hover:border-primary hover:bg-secondary"
          >
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-gold/25 text-gold-foreground">
              <History className="size-5" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span id="past-winners-link" className="block font-display text-lg font-semibold">Past Tournaments & Winners</span>
              <span className="block text-sm text-muted-foreground">Winners, courses and season awards from earlier BAGG seasons, back to 2006.</span>
            </span>
            <ArrowRight className="size-5 shrink-0 text-primary" aria-hidden="true" />
          </Link>
        </section>

      </div>
    </div>
  );
}
