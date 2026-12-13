export type PlayerResult = { date: string; tournament: string; place: string; points: number; scores: string };

/** Organizer-editable format: Date | Tournament | Place | Points | Score. */
export function parsePlayerResults(text: string): PlayerResult[] {
  return text.split("\n").flatMap((line) => {
    const [date, tournament, place, points, scores] = line.split("|").map((part) => part.trim());
    if (!date || !tournament || !place || !points) return [];
    const value = Number(points.replaceAll(",", ""));
    if (!Number.isFinite(value)) return [];
    return [{ date, tournament, place, points: value, scores: scores ?? "" }];
  });
}

export function finishMetrics(results: PlayerResult[]) {
  let wins = 0;
  let topTens = 0;
  for (const result of results) {
    const match = /^(?:T\s*)?([1-9]\d*)$/i.exec(result.place.trim());
    if (!match) continue;
    const place = Number(match[1]);
    if (place === 1) wins++;
    if (place <= 10) topTens++;
  }
  return { wins, topTens };
}

export function formatPoints(points: number) {
  return points.toLocaleString("en-US", { maximumFractionDigits: 2 });
}

export type RankMovement = { kind: "up" | "down"; places: number } | { kind: "same" } | { kind: "new" };

/** Ranking change from the previous season; a player absent from that season is new. */
export function rankMovement(rank: number, previousRank: number | undefined): RankMovement {
  if (previousRank === undefined) return { kind: "new" };
  if (previousRank === rank) return { kind: "same" };
  return previousRank > rank ? { kind: "up", places: previousRank - rank } : { kind: "down", places: rank - previousRank };
}

/** Player ranks for one season keyed by player, or null when that season was not copied. */
export function seasonRanks(players: { season: number; player_key: string; rank: number }[], season: number): Map<string, number> | null {
  const ranks = new Map(players.filter((player) => player.season === season).map((player) => [player.player_key, player.rank]));
  return ranks.size > 0 ? ranks : null;
}
