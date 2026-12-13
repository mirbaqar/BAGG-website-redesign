import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Trophy } from "lucide-react";

import { BlueGolfEmbed } from "@/components/bluegolf-embed";
import { RouteError, RouteNotFound } from "@/components/route-states";
import { PageIntro } from "@/components/site-chrome";
import { honorsQuery, settingsQuery } from "@/lib/queries";

export const Route = createFileRoute("/standings")({
  loader: ({ context: { queryClient } }) =>
    Promise.all([queryClient.ensureQueryData(settingsQuery), queryClient.ensureQueryData(honorsQuery)]),
  head: () => ({
    meta: [
      { title: "Player of the Year standings | BAGG" },
      { name: "description", content: "Live BAGG Player of the Year standings from BlueGolf, plus season honors and past winners." },
      { property: "og:title", content: "Player of the Year standings | BAGG" },
      { property: "og:description", content: "Live Player of the Year standings from BlueGolf and BAGG season honors." },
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
  const seasons = [...new Set(honors.map((h) => h.season))];

  return (
    <div>
      <PageIntro eyebrow="Standings & results" title="Player of the Year">
        Points are kept in BlueGolf, so what you see here is always the current standing.
      </PageIntro>
      <div className="mx-auto max-w-5xl space-y-12 px-4 py-10">
        {settings?.bluegolf_standings_url ? (
          <BlueGolfEmbed
            url={settings.bluegolf_standings_url}
            title="Player of the Year standings"
            embed={settings.embed_bluegolf}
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
