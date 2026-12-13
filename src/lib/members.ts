import { finishMetrics, parsePlayerResults, type PlayerResult } from "./standings";

export type StandingRow = { season: number; player_key: string; rank: number; events_played: number; points: number; results: string; details_available: boolean };
export type SeasonRecord = { season: number; rank: number; tied: boolean; events: number; points: number; wins: number; topTens: number; results: PlayerResult[]; detailsAvailable: boolean };
export type Career = { seasons: SeasonRecord[]; events: number; wins: number; topTens: number; points: number; best: { rank: number; season: number } | null };

/** A member's stored POY seasons (newest first) with totals; empty when the member has no BlueGolf player ID. */
export function memberCareer(playerKey: string | null, standings: StandingRow[]): Career {
  const seasons: SeasonRecord[] = playerKey
    ? standings
        .filter((row) => row.player_key === playerKey)
        .map((row) => {
          const results = parsePlayerResults(row.results);
          const { wins, topTens } = finishMetrics(results);
          const tied = standings.some((other) => other !== row && other.season === row.season && other.rank === row.rank);
          return { season: row.season, rank: row.rank, tied, events: row.events_played, points: Number(row.points), wins, topTens, results, detailsAvailable: row.details_available };
        })
        .sort((a, b) => b.season - a.season)
    : [];
  let best: Career["best"] = null;
  for (const season of seasons) if (!best || season.rank < best.rank) best = { rank: season.rank, season: season.season };
  const sum = (pick: (season: SeasonRecord) => number) => seasons.reduce((total, season) => total + pick(season), 0);
  return { seasons, events: sum((s) => s.events), wins: sum((s) => s.wins), topTens: sum((s) => s.topTens), points: sum((s) => s.points), best };
}

export type Searchable = { first_name: string; last_name: string; email?: string; mobile?: string; handicap_id?: string };

/** Every word typed must appear in the member's name, email or Handicap ID, or (3+ digits) in their phone number. */
export function matchesMember(member: Searchable, query: string): boolean {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const text = [member.first_name, member.last_name, member.email ?? "", member.handicap_id ?? ""].join(" ").toLowerCase();
  const phone = (member.mobile ?? "").replace(/\D/g, "");
  return words.every((word) => {
    if (text.includes(word)) return true;
    const digits = word.replace(/\D/g, "");
    return digits.length >= 3 && /^[\d()+.-]+$/.test(word) && phone.includes(digits);
  });
}

export const MEMBER_SORTS = [
  { value: "name", label: "Name (A–Z)", descending: false },
  { value: "index", label: "Index", descending: false },
  { value: "wins", label: "Wins", descending: true },
  { value: "top10", label: "Top 10", descending: true },
] as const;
export type MemberSort = (typeof MEMBER_SORTS)[number]["value"];

/** The direction a column sorts in when first chosen: names A–Z, lowest index first, most wins and top tens first. */
export function defaultDescending(sort: MemberSort): boolean {
  return MEMBER_SORTS.find((option) => option.value === sort)?.descending ?? false;
}

type Sortable = { first_name: string; last_name: string; handicap_index: number | null; career: Career };

/** Names sort as displayed (first name, then last name); ties in other columns fall back to the name. Members without an index always come last. */
export function sortMembers<T extends Sortable>(members: T[], sort: MemberSort, descending = defaultDescending(sort)): T[] {
  const byName = (a: T, b: T) => a.first_name.localeCompare(b.first_name) || a.last_name.localeCompare(b.last_name);
  const flip = descending ? -1 : 1;
  return [...members].sort((a, b) => {
    if (sort === "name") return flip * byName(a, b);
    if (sort === "index") {
      if (a.handicap_index === null || b.handicap_index === null) return (a.handicap_index === null ? 1 : 0) - (b.handicap_index === null ? 1 : 0) || byName(a, b);
      return flip * (a.handicap_index - b.handicap_index) || byName(a, b);
    }
    const value = (member: T) => (sort === "wins" ? member.career.wins : member.career.topTens);
    return flip * (value(a) - value(b)) || byName(a, b);
  });
}
