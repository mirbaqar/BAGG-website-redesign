export interface PastResult {
  id: string;
  season: number;
  sort_order: number;
  name: string;
  date_label: string;
  course: string;
  format: string;
  winner: string;
  major: boolean;
  category: string;
  note: string;
}

export interface PastSeason {
  season: number;
  awards: PastResult[];
  events: PastResult[];
}

/** Seasons newest first; inside a season, awards are kept apart from tournaments, each in stored order. */
export function groupSeasons(rows: readonly PastResult[]): PastSeason[] {
  const bySeason = new Map<number, PastResult[]>();
  for (const row of rows) bySeason.set(row.season, [...(bySeason.get(row.season) ?? []), row]);
  return [...bySeason.entries()]
    .sort(([a], [b]) => b - a)
    .map(([season, list]) => {
      const sorted = [...list].sort((a, b) => a.sort_order - b.sort_order);
      return {
        season,
        awards: sorted.filter((row) => row.category === "award"),
        events: sorted.filter((row) => row.category !== "award"),
      };
    });
}

/** Entries whose tournament, winner, course or season contain every typed word, ignoring case. */
export function searchResults<T extends PastResult>(rows: readonly T[], text: string): T[] {
  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [...rows];
  return rows.filter((row) => {
    const haystack = `${row.season} ${row.name} ${row.winner} ${row.course}`.toLowerCase();
    return words.every((word) => haystack.includes(word));
  });
}

/** Years between the oldest and newest stored season that have no entries at all, written as ranges. */
export function missingSeasons(seasons: readonly number[], through: number): string[] {
  if (seasons.length === 0) return [];
  const have = new Set(seasons);
  const ranges: string[] = [];
  let start: number | null = null;
  for (let year = Math.min(...seasons); year <= through + 1; year += 1) {
    const missing = year <= through && !have.has(year);
    if (missing && start === null) start = year;
    if (!missing && start !== null) {
      ranges.push(start === year - 1 ? String(start) : `${start}–${year - 1}`);
      start = null;
    }
  }
  return ranges;
}
