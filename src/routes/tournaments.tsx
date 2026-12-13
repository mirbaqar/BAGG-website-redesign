import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { ExternalLink } from "lucide-react";

import { BlueGolfEmbed } from "@/components/bluegolf-embed";
import { RouteError, RouteNotFound } from "@/components/route-states";
import { PageIntro } from "@/components/site-chrome";
import { TournamentCard } from "@/components/tournament-card";
import { scheduleSeasons, scheduleUrl } from "@/lib/bluegolf";
import { formatDate, todayPacific } from "@/lib/dates";
import { albumsQuery, settingsQuery, tournamentsQuery } from "@/lib/queries";
import { pastTournaments } from "@/lib/tournaments";

export const Route = createFileRoute("/tournaments")({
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
  const today = todayPacific();
  const upcoming = tournaments.filter((t) => t.event_date >= today);
  const past = pastTournaments(tournaments, today);
  const albumFor = (id: string) => albums.find((a) => a.tournament_id === id)?.id;
  const currentYear = Number(today.slice(0, 4));
  const seasons = scheduleSeasons(currentYear);
  const seasonUrl = settings?.bluegolf_schedule_url || scheduleUrl(currentYear);
  // Results of the current year; early in a new year, the latest season that has results.
  const resultsYear = past.some((t) => t.event_date.startsWith(`${currentYear}-`))
    ? String(currentYear)
    : (past[0]?.event_date.slice(0, 4) ?? String(currentYear));
  const seasonResults = past
    .filter((t) => t.event_date.startsWith(`${resultsYear}-`))
    .sort((a, b) => a.event_date.localeCompare(b.event_date));
  const lastUpdated = tournaments.map((t) => t.updated_at).sort().at(-1);

  return (
    <div>
      <PageIntro eyebrow="Schedule" title="Tournaments">
        Register, follow live scoring and see results. Registration and scoring run on BlueGolf.
      </PageIntro>
      <div className="mx-auto max-w-4xl space-y-12 px-4 py-10">
        <section>
          <h2 className="text-2xl font-semibold">Coming up</h2>
          {upcoming.length > 0 ? (
            <div className="mt-4 space-y-4">
              {upcoming.map((t) => (
                <TournamentCard key={t.id} tournament={t} today={today} albumId={albumFor(t.id)} />
              ))}
            </div>
          ) : (
            <p className="mt-3 rounded-2xl border border-dashed border-border bg-card p-6 text-muted-foreground">
              Next season's schedule is coming soon. Dates will appear here as soon as they are announced.
            </p>
          )}
          {lastUpdated ? (
            <p className="mt-3 text-xs text-muted-foreground">
              Schedule last updated {formatDate(lastUpdated, { month: "long", day: "numeric", year: "numeric" })}
            </p>
          ) : null}
        </section>

        <section id="season-schedule" className="scroll-mt-24">
          <h2 className="text-2xl font-semibold">Season schedule & results</h2>
          <div role="group" aria-label="Seasons" className="mt-4 flex flex-wrap gap-2">
            {seasons.map((year) =>
              year === currentYear ? (
                <span
                  key={year}
                  aria-current="true"
                  className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
                >
                  {year}
                </span>
              ) : (
                <a
                  key={year}
                  href={scheduleUrl(year)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-foreground hover:bg-muted"
                >
                  {year}
                  <ExternalLink className="size-3.5 text-muted-foreground" aria-hidden="true" />
                  <span className="sr-only">schedule on BlueGolf, opens in a new tab</span>
                </a>
              ),
            )}
          </div>
          {seasonResults.length > 0 ? (
            <div className="mt-4 space-y-2.5">
              {seasonResults.map((t) => (
                <TournamentCard key={t.id} tournament={t} today={today} albumId={albumFor(t.id)} />
              ))}
            </div>
          ) : null}
          <div className="mt-4">
            <BlueGolfEmbed
              url={seasonUrl}
              title={`${currentYear} schedule`}
              embed={settings?.embed_bluegolf ?? false}
              highlight
              description="Registration, pairings, tee sheets and live scorecards."
            />
          </div>
        </section>

      </div>
    </div>
  );
}
