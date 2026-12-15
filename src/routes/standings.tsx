import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";

import { BlueGolfEmbed } from "@/components/bluegolf-embed";
import { RouteError, RouteNotFound } from "@/components/route-states";
import { PageIntro } from "@/components/site-chrome";
import { MipHighlights, MipList, MipSpotlight } from "@/components/mip-list";
import { StandingsList } from "@/components/standings-list";
import { mipKey, mipSeasonHighlights, mipSeasons, mipTrends, rankImproved } from "@/lib/mip";
import { membersQuery, mipQuery, settingsQuery, standingsQuery, type MipRow } from "@/lib/queries";
import { seasonRanks } from "@/lib/standings";

export const Route = createFileRoute("/standings")({
  validateSearch: (search: Record<string, unknown>): { season?: number; view?: "mip" } => {
    const season = Number(search["season"]);
    return {
      ...(Number.isInteger(season) && season > 2000 ? { season } : {}),
      ...(search["view"] === "mip" ? { view: "mip" as const } : {}),
    };
  },
  loader: ({ context: { queryClient } }) =>
    Promise.all([queryClient.ensureQueryData(settingsQuery), queryClient.ensureQueryData(standingsQuery), queryClient.ensureQueryData(mipQuery), queryClient.ensureQueryData(membersQuery)]),
  head: () => ({
    meta: [
      { title: "Standings: Player of the Year and Most Improved Player | BAGG" },
      { name: "description", content: "BAGG Player of the Year points, wins and top-ten finishes, plus the year-end Most Improved Player ranking." },
      { property: "og:title", content: "Standings: Player of the Year and Most Improved Player | BAGG" },
      { property: "og:description", content: "Player of the Year points, wins and top-ten finishes, plus the year-end Most Improved Player ranking." },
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
  const { data: standings } = useSuspenseQuery(standingsQuery);
  const { season: requested, view } = Route.useSearch();
  const showMip = view === "mip";
  const { data: mipEntries } = useSuspenseQuery(mipQuery);
  const standingsSeasons = [...new Set([...standings.map((player) => player.season), ...mipSeasons(mipEntries)])].sort((a, b) => b - a);
  const standingsSeason = standingsSeasons.find((year) => year === requested) ?? standingsSeasons[0];
  const seasonSearch = standingsSeason === undefined || standingsSeason === standingsSeasons[0] ? {} : { season: standingsSeason };
  const players = standings.filter((player) => player.season === standingsSeason);
  const previousSeason = (standingsSeason ?? 0) - 1;
  const previousRanks = seasonRanks(standings, previousSeason);
  const refreshedOn = players.map((player) => player.refreshed_on).sort()[0];

  return (
    <div>
      <PageIntro eyebrow="Standings & results" title={showMip ? "Most Improved Player" : "Player of the Year"}>
        {showMip
          ? "Recognized once a year: the member whose Handicap Index improved the most over the season."
          : "The season at a glance: points, wins and top-ten finishes. Select a player to see their tournament outcomes."}
      </PageIntro>
      <div className="mx-auto max-w-5xl space-y-8 px-4 py-10">
        <div className="space-y-4">
        {standingsSeasons.length > 1 ? (
          <nav aria-label="Standings season" className="flex flex-wrap gap-2 border-b border-border pb-3">
            {standingsSeasons.map((year) => {
              const active = year === standingsSeason;
              return (
                <Link
                  key={year}
                  to="/standings"
                  search={{ ...(year === standingsSeasons[0] ? {} : { season: year }), ...(showMip ? { view: "mip" as const } : {}) }}
                  replace
                  resetScroll={false}
                  aria-current={active ? "page" : undefined}
                  className={`rounded-full px-5 py-2 text-sm font-semibold transition-colors ${active ? "bg-fairway text-fairway-foreground shadow-card" : "border border-border bg-card text-foreground hover:bg-secondary"}`}
                >
                  {year}
                </Link>
              );
            })}
          </nav>
        ) : null}
        <nav aria-label="Standings view" className="inline-flex max-w-full rounded-full border border-border bg-card p-1 shadow-card">
          {([["poy", "Player of the Year"], ["mip", "Most Improved Player"]] as const).map(([id, label]) => {
            const active = (id === "mip") === showMip;
            return (
              <Link
                key={id}
                to="/standings"
                search={id === "mip" ? { ...seasonSearch, view: "mip" as const } : seasonSearch}
                replace
                resetScroll={false}
                aria-current={active ? "page" : undefined}
                className={`rounded-full px-4 py-2 text-center text-sm font-semibold transition-colors sm:px-6 ${active ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-secondary"}`}
              >
                {label}
              </Link>
            );
          })}
        </nav>
        </div>
        {showMip && standingsSeason !== undefined ? <MipView season={standingsSeason} entries={mipEntries} /> : null}
        {!showMip && players.length > 0 ? (
          <section className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div><h2 className="text-2xl font-semibold">{standingsSeason} standings</h2><p className="mt-1 text-sm text-muted-foreground">{players.length} players · Updated {refreshedOn} · Copied from BlueGolf</p></div>
              <a href={`https://ncgaclub.bluegolf.com/bluegolf/ncgaclubbayareaggroup${String(standingsSeason ?? 2026).slice(-2)}/poy/playeroftheyearpoy/index.htm?start=0&sort=standings`} target="_blank" rel="noreferrer" className="text-sm font-medium text-primary underline underline-offset-4">{standingsSeason} standings on BlueGolf ↗</a>
            </div>
            <StandingsList key={standingsSeason} players={players} previousRanks={previousRanks} previousSeason={previousSeason} />
            <p className="text-xs leading-relaxed text-muted-foreground">{previousRanks ? `The “vs ${previousSeason}” column shows places gained or lost against the ${previousSeason} final ranking; “New” means the player was not ranked that season. ` : `No ${previousSeason} standings are available on BlueGolf, so ranking movement cannot be shown for this season. `}</p>
            <p className="text-xs leading-relaxed text-muted-foreground">Wins include tied firsts. Top 10 includes wins and ties at tenth. Finishes follow BlueGolf’s POY breakdown, which may reflect flight or contest places, not an overall tournament placing. Official points are kept as listed by BlueGolf. This is a periodically refreshed snapshot, not a live feed.</p>
          </section>
        ) : null}
        {showMip ? null : settings?.bluegolf_standings_url ? (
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

      </div>
    </div>
  );
}

function MipView({ season, entries }: { season: number; entries: MipRow[] }) {
  const { data: members } = useSuspenseQuery(membersQuery);
  const note = "The Most Improved Player is named at the end of each year, once the NCGA publishes its Most Improved Golfer report in December.";
  if (!entries.some((entry) => entry.season === season))
    return <p data-testid="mip-empty" className="rounded-2xl border border-dashed border-border bg-card p-6 text-muted-foreground">We currently do not have Most Improved Player information for {season}.</p>;
  const rows = rankImproved(entries, season);
  const trends = mipTrends(entries, season);
  const highlights = mipSeasonHighlights(rows, trends, season);
  const photos = new Map(members.flatMap((member) => (member.photo ? [[mipKey(`${member.first_name} ${member.last_name}`), member.photo] as const] : [])));
  return (
    <section className="space-y-6">
      <MipSpotlight season={season} winners={rows.filter((row) => row.rank === 1)} photos={photos} trends={trends} />
      <MipHighlights highlights={highlights} />
      <div className="space-y-4">
        <div><h2 className="text-2xl font-semibold">{season} most improved ranking</h2><p className="mt-1 text-sm text-muted-foreground">{rows.length} members · From the NCGA Most Improved Golfer report</p></div>
        <MipList season={season} rows={rows} photos={photos} trends={trends} />
        <p className="text-xs leading-relaxed text-muted-foreground">Improvement factor = (starting Handicap Index + 12) ÷ (ending Handicap Index + 12), comparing the first and last index revisions of the season; the highest factor is the Most Improved Player. A minus change means the index came down. Only golfers who were BAGG members that season are listed.</p>
        {highlights.length > 0 || trends.values().next().value?.movement ? <p className="text-xs leading-relaxed text-muted-foreground">Under each name: places gained or lost against the {season - 1} ranking, and the index change from the start of the member’s first listed season in a row to the end of {season}. “Improved years running” counts seasons in a row with an index that came down.</p> : null}
        <p className="text-xs leading-relaxed text-muted-foreground">{note}</p>
      </div>
    </section>
  );
}
