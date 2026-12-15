import { rankMovement, type RankMovement } from "@/lib/standings";

export type MipEntry = { season: number; player_name: string; start_index: number; end_index: number };
export type RankedMip<T extends MipEntry> = T & { factor: number; change: number; rank: number; tied: boolean };

/** NCGA improvement factor: (starting index + 12) / (ending index + 12). Higher is more improved. */
export function improvementFactor(startIndex: number, endIndex: number): number {
  return (startIndex + 12) / (endIndex + 12);
}

export function formatFactor(factor: number): string {
  return factor.toFixed(3);
}

/** Index movement over the season; a drop (improvement) shows a minus sign. */
export function formatIndexChange(change: number): string {
  if (change === 0) return "0.0";
  return `${change < 0 ? "−" : "+"}${Math.abs(change).toFixed(1)}`;
}

/** One season's entries, most improved first. Identical start and end indexes share a place; the next place skips ahead. */
export function rankImproved<T extends MipEntry>(rows: T[], season: number): RankedMip<T>[] {
  const scored = rows
    .filter((row) => row.season === season)
    .map((row) => ({ ...row, factor: improvementFactor(row.start_index, row.end_index), change: Math.round((row.end_index - row.start_index) * 10) / 10 }))
    .sort((a, b) => b.factor - a.factor || a.player_name.localeCompare(b.player_name));
  const same = (a: number, b: number) => Math.abs(a - b) < 1e-9;
  let rank = 0;
  return scored.map((row, index) => {
    const previous = scored[index - 1];
    const next = scored[index + 1];
    if (!previous || !same(previous.factor, row.factor)) rank = index + 1;
    const tied = (previous !== undefined && same(previous.factor, row.factor)) || (next !== undefined && same(next.factor, row.factor));
    return { ...row, rank, tied };
  });
}

/** Seasons with a stored report, newest first. */
export function mipSeasons(rows: { season: number }[]): number[] {
  return [...new Set(rows.map((row) => row.season))].sort((a, b) => b - a);
}

export type MipTrend = {
  /** Places gained or lost against the previous season's ranking; null when that season has no report. */
  movement: RankMovement | null;
  previousRank: number | undefined;
  /** Seasons in a row, ending with this one, in which the index came down (factor above 1). */
  streak: number;
  /** Index movement from the start of the player's unbroken run of listed seasons to the end of this one. */
  since: { season: number; change: number } | null;
  /** Earlier seasons this player won, newest first. */
  titles: number[];
};

export function mipKey(name: string): string {
  return name.trim().toLowerCase();
}

/** Year-over-year story for every player listed in a season, looking back only, so a past season never changes. */
export function mipTrends<T extends MipEntry>(rows: T[], season: number): Map<string, MipTrend> {
  const bySeason = new Map(mipSeasons(rows).map((year) => [year, new Map(rankImproved(rows, year).map((row) => [mipKey(row.player_name), row]))]));
  const previous = bySeason.get(season - 1);
  const trends = new Map<string, MipTrend>();
  for (const [name, row] of bySeason.get(season) ?? []) {
    let streak = 0;
    let improving = true;
    let first = row;
    for (let year = season; ; year--) {
      const entry = bySeason.get(year)?.get(name);
      if (!entry) break;
      first = entry;
      if (improving && entry.factor > 1 + 1e-9) streak++;
      else improving = false;
    }
    const titles = [...bySeason].filter(([year, ranked]) => year < season && ranked.get(name)?.rank === 1).map(([year]) => year).sort((a, b) => b - a);
    const previousRank = previous?.get(name)?.rank;
    trends.set(name, {
      movement: previous ? rankMovement(row.rank, previousRank) : null,
      previousRank,
      streak,
      since: first.season < season ? { season: first.season, change: Math.round((row.end_index - first.start_index) * 10) / 10 } : null,
      titles,
    });
  }
  return trends;
}

export type MipSeasonHighlight = { id: "streak" | "drop" | "climb"; label: string; value: string; names: string[] };

/** Season talking points: longest improving run, biggest multi-year index drop and biggest climb in the ranking. Ties share a card. */
export function mipSeasonHighlights(rows: MipEntry[], trends: Map<string, MipTrend>, season: number): MipSeasonHighlight[] {
  const listed = rows.flatMap((row) => {
    const trend = trends.get(mipKey(row.player_name));
    return trend ? [{ name: row.player_name, trend }] : [];
  });
  const highlights: MipSeasonHighlight[] = [];
  const longest = Math.max(0, ...listed.map(({ trend }) => trend.streak));
  if (longest >= 2) highlights.push({ id: "streak", label: "Longest improving run", value: `${longest} seasons in a row`, names: listed.filter(({ trend }) => trend.streak === longest).map(({ name }) => name) });
  const drops = listed.flatMap(({ name, trend }) => (trend.since && trend.since.change < 0 ? [{ name, ...trend.since }] : []));
  const deepest = Math.min(0, ...drops.map((drop) => drop.change));
  const leaders = drops.filter((drop) => drop.change === deepest);
  const from = leaders[0]?.season;
  if (from !== undefined) highlights.push({ id: "drop", label: leaders.every((drop) => drop.season === from) ? `Biggest index drop since ${from}` : "Biggest multi-year index drop", value: formatIndexChange(deepest), names: leaders.map((drop) => drop.name) });
  const climbs = listed.flatMap(({ name, trend }) => (trend.movement?.kind === "up" ? [{ name, places: trend.movement.places }] : []));
  const highest = Math.max(0, ...climbs.map((climb) => climb.places));
  if (highest > 0) highlights.push({ id: "climb", label: `Biggest climb from ${season - 1}`, value: `▲ ${highest} places`, names: climbs.filter((climb) => climb.places === highest).map((climb) => climb.name) });
  return highlights;
}
