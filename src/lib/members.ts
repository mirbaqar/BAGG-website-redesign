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
  { value: "name", label: "Name (A–Z)" },
  { value: "index", label: "Lowest index" },
  { value: "points", label: "Most points" },
  { value: "wins", label: "Most wins" },
] as const;
export type MemberSort = (typeof MEMBER_SORTS)[number]["value"];

type Sortable = { first_name: string; last_name: string; handicap_index: number | null; career: Career };

export function sortMembers<T extends Sortable>(members: T[], sort: MemberSort): T[] {
  const byName = (a: T, b: T) => a.last_name.localeCompare(b.last_name) || a.first_name.localeCompare(b.first_name);
  return [...members].sort((a, b) => {
    if (sort === "index") return (a.handicap_index ?? Infinity) - (b.handicap_index ?? Infinity) || byName(a, b);
    if (sort === "points") return b.career.points - a.career.points || byName(a, b);
    if (sort === "wins") return b.career.wins - a.career.wins || b.career.topTens - a.career.topTens || byName(a, b);
    return byName(a, b);
  });
}
