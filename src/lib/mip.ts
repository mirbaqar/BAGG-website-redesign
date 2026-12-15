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
