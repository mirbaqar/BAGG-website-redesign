import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Trophy } from "lucide-react";

import { BlueGolfEmbed } from "@/components/bluegolf-embed";
import { RouteError, RouteNotFound } from "@/components/route-states";
import { PageIntro } from "@/components/site-chrome";
import { StandingsList } from "@/components/standings-list";
import { honorsQuery, settingsQuery, standingsQuery } from "@/lib/queries";

export const Route = createFileRoute("/standings")({
  loader: ({ context: { queryClient } }) =>
    Promise.all([queryClient.ensureQueryData(settingsQuery), queryClient.ensureQueryData(honorsQuery), queryClient.ensureQueryData(standingsQuery)]),
  head: () => ({
    meta: [
      { title: "Player of the Year standings | BAGG" },
      { name: "description", content: "BAGG Player of the Year points, wins, top-ten finishes and tournament outcomes copied from BlueGolf." },
      { property: "og:title", content: "Player of the Year standings | BAGG" },
      { property: "og:description", content: "Player of the Year points, wins and top-ten finishes from BlueGolf, plus BAGG season honors." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: StandingsPage,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function StandingsPage() {
  const { data: settings } = useSuspenseQuery(settingsQuery);
  const { data: honors } = useSuspenseQuery(honorsQuery);
  const { data: standings } = useSuspenseQuery(standingsQuery);
  const standingsSeason = standings[0]?.season;
  const players = standings.filter((player) => player.season === standingsSeason);
  const refreshedOn = players.map((player) => player.refreshed_on).sort()[0];
  const seasons = [...new Set(honors.map((h) => h.season))];

  return (
    <div>
      <PageIntro eyebrow="Standings & results" title="Player of the Year">
        The season at a glance: points, wins and top-ten finishes. Select a player to see their tournament outcomes.
      </PageIntro>
      <div className="mx-auto max-w-5xl space-y-12 px-4 py-10">
        {players.length > 0 ? (
          <section className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div><h2 className="text-2xl font-semibold">{standingsSeason} standings</h2><p className="mt-1 text-sm text-muted-foreground">{players.length} players · Updated {refreshedOn} · Copied from BlueGolf</p></div>
              <a href={`https://ncgaclub.bluegolf.com/bluegolf/ncgaclubbayareaggroup${String((standingsSeason ?? 2026) - 1).slice(-2)}/poy/playeroftheyearpoy/index.htm?start=0&sort=standings`} target="_blank" rel="noreferrer" className="text-sm font-medium text-primary underline underline-offset-4">Previous season on BlueGolf ↗</a>
            </div>
            <StandingsList players={players} />
            <p className="text-xs leading-relaxed text-muted-foreground">Wins include tied firsts. Top 10 includes wins and ties at tenth. Finishes follow BlueGolf’s POY breakdown, which may reflect flight or contest places, not an overall tournament placing. Official points are kept as listed by BlueGolf. This is a periodically refreshed snapshot, not a live feed.</p>
          </section>
        ) : null}
        {settings?.bluegolf_standings_url ? (
          <BlueGolfEmbed
            url={settings.bluegolf_standings_url}
            title="Player of the Year standings"
            embed={false}
            highlight
            description="Open the official standings and player details on BlueGolf."
          />
        ) : (
          <p className="rounded-2xl border border-dashed border-border bg-card p-6 text-muted-foreground">
            Standings will appear here once the season is under way.
          </p>
        )}

        {seasons.length > 0 ? (
          <section>
            <h2 className="text-2xl font-semibold">Season honors</h2>
            <div className="mt-4 space-y-8">
              {seasons.map((season) => (
                <div key={season}>
                  <h3 className="text-lg font-semibold text-muted-foreground">{season}</h3>
                  <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                    {honors
                      .filter((h) => h.season === season)
                      .map((h) => (
                        <li key={h.id} className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4 shadow-card">
                          {h.photo ? (
                            <img src={h.photo} alt="" loading="lazy" className="size-20 shrink-0 rounded-full object-cover object-top ring-2 ring-gold" />
                          ) : (
                            <span className="grid size-20 shrink-0 place-items-center rounded-full bg-secondary">
                              <Trophy className="size-7 text-primary" aria-hidden="true" />
                            </span>
                          )}
                          <div className="min-w-0">
                            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{h.award}</p>
                            <p className="truncate font-display text-2xl font-semibold">{h.winner_name}</p>
                          </div>
                        </li>
                      ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}
