import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import { BlueGolfEmbed } from "@/components/bluegolf-embed";
import { RouteError, RouteNotFound } from "@/components/route-states";
import { PageIntro } from "@/components/site-chrome";
import { TournamentCard } from "@/components/tournament-card";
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

        {settings?.bluegolf_schedule_url ? (
          <BlueGolfEmbed
            url={settings.bluegolf_schedule_url}
            title="BlueGolf tournament portal"
            embed={settings.embed_bluegolf}
            description="Registration, pairings, tee sheets and live scorecards."
          />
        ) : null}

        {past.length > 0 ? (
          <section>
            <h2 className="text-2xl font-semibold">Results & recaps</h2>
            <div className="mt-4 space-y-4">
              {past.map((t) => (
                <TournamentCard key={t.id} tournament={t} today={today} albumId={albumFor(t.id)} />
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}
