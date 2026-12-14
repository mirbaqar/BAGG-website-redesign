import { ChevronDown, ExternalLink, Trophy } from "lucide-react";

import type { Tables } from "@/integrations/supabase/types";
import { finishMetrics, formatPoints, parsePlayerResults, rankMovement, type PlayerResult, type RankMovement } from "@/lib/standings";

export function ResultsTable({ name, results }: { name: string; results: PlayerResult[] }) {
  return (
    <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs sm:text-sm">
                      <caption className="sr-only">Tournament results for {name}</caption>
                      <thead className="text-muted-foreground"><tr><th className="pb-2 pr-3">Date</th><th className="pb-2 pr-3">Tournament</th><th className="pb-2 pr-3 text-center">Place</th><th className="hidden pb-2 pr-3 text-right sm:table-cell">Score</th><th className="pb-2 text-right">Points</th></tr></thead>
                      <tbody>{results.map((result, index) => <tr key={index} className="border-t border-border"><td className="whitespace-nowrap py-2 pr-3 font-bold text-foreground">{result.date}</td><td className="py-2 pr-3">{result.tournament}</td><td className="py-2 pr-3 text-center font-semibold text-primary">{result.place}</td><td className="hidden py-2 pr-3 text-right text-muted-foreground sm:table-cell">{result.scores === "scorecard" ? "—" : result.scores}</td><td className="py-2 text-right tabular-nums">{formatPoints(result.points)}</td></tr>)}</tbody>
                    </table>
    </div>
  );
}

function Movement({ move }: { move: RankMovement | null }) {
  if (!move) return <span className="text-muted-foreground">—</span>;
  if (move.kind === "new") return <span className="rounded-full bg-gold/25 px-1.5 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wide text-foreground">New</span>;
  if (move.kind === "same") return <span className="text-muted-foreground"><span aria-hidden="true">=</span><span className="sr-only">No change</span></span>;
  const up = move.kind === "up";
  return (
    <span className={`whitespace-nowrap font-semibold tabular-nums ${up ? "text-primary" : "text-destructive"}`}>
      <span aria-hidden="true">{up ? "▲" : "▼"}</span> {move.places}
      <span className="sr-only">{up ? " places up" : " places down"}</span>
    </span>
  );
}

export function StandingsList({ players, previousRanks, previousSeason }: { players: Tables<"poy_standings">[]; previousRanks: Map<string, number> | null; previousSeason: number }) {
  const rankCounts = new Map<number, number>();
  for (const player of players) rankCounts.set(player.rank, (rankCounts.get(player.rank) ?? 0) + 1);
  return (
    <section aria-label="Player standings" className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
      <div className="grid grid-cols-[2rem_minmax(0,1fr)_4.5rem] gap-2 bg-fairway px-4 py-3 text-xs font-semibold uppercase tracking-wider text-fairway-foreground sm:grid-cols-[3rem_minmax(0,1fr)_4.5rem_4rem_3.5rem_4rem_5.5rem]">
        <span>#</span><span>Player</span><span className="hidden text-center sm:block">vs {previousSeason}</span><span className="hidden text-center sm:block">Events</span><span className="hidden text-center sm:block">Wins</span><span className="hidden text-center sm:block">Top 10</span><span className="text-right">Points</span>
      </div>
      <div className="divide-y divide-border">
        {players.map((player) => {
          const results = parsePlayerResults(player.results);
          const { wins, topTens } = finishMetrics(results);
          const move = previousRanks ? rankMovement(player.rank, previousRanks.get(player.player_key)) : null;
          const rankLabel = `${(rankCounts.get(player.rank) ?? 0) > 1 ? "T" : ""}${player.rank}`;
          return (
            <details key={player.id} className="group" data-testid={`player-${player.player_key}`}>
              <summary className={`grid cursor-pointer list-none grid-cols-[2rem_minmax(0,1fr)_4.5rem] items-center gap-2 px-4 py-3 transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-primary sm:grid-cols-[3rem_minmax(0,1fr)_4.5rem_4rem_3.5rem_4rem_5.5rem] [&::-webkit-details-marker]:hidden ${player.rank <= 3 ? "bg-gold/10" : ""}`}>
                <span className="text-sm font-semibold text-muted-foreground">{player.rank <= 3 ? <span className="flex items-center gap-1 text-primary"><Trophy className="size-3.5" aria-hidden="true" />{rankLabel}</span> : rankLabel}</span>
                <span className="min-w-0">
                  <span className="flex items-center gap-2"><span className="truncate text-sm font-semibold sm:text-base">{player.player_name}</span><ChevronDown className="size-3.5 shrink-0 text-muted-foreground group-open:rotate-180" aria-hidden="true" /></span>
                  <span className="mt-1 block text-xs text-muted-foreground sm:hidden">{move ? <><Movement move={move} /> · </> : null}{player.events_played} events · {player.details_available ? `${wins} wins · ${topTens} top 10` : "Finishes unavailable"}</span>
                </span>
                <span className="hidden text-center text-sm sm:block" data-testid="movement"><Movement move={move} /></span>
                <span className="hidden text-center text-sm tabular-nums sm:block">{player.events_played}</span>
                <span className="hidden text-center text-sm tabular-nums sm:block">{player.details_available ? wins : "—"}</span>
                <span className="hidden text-center text-sm tabular-nums sm:block">{player.details_available ? topTens : "—"}</span>
                <span className="text-right font-display text-lg font-semibold tabular-nums text-primary">{formatPoints(player.points)}</span>
              </summary>
              <div className="border-t border-border bg-secondary/40 px-4 py-4 sm:px-6">
                <h3 className="mb-3 text-sm font-semibold">{player.player_name} · Tournament finishes</h3>
                {player.details_available && results.length > 0 ? (
                  <ResultsTable name={player.player_name} results={results} />
                ) : <p className="text-sm text-muted-foreground">Tournament details have not been copied yet.</p>}
                <a className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-primary underline underline-offset-4" href={`https://ncgaclub.bluegolf.com/bluegolf/ncgaclubbayareaggroup${String(player.season).slice(-2)}/poy/playeroftheyearpoy/index.htm?start=0&sort=standings`} target="_blank" rel="noreferrer">View on BlueGolf<ExternalLink className="size-3" aria-hidden="true" /></a>
              </div>
            </details>
          );
        })}
      </div>
    </section>
  );
}