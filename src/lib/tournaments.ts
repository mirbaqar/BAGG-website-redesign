export type TournamentStatus =
  | "completed"
  | "today"
  | "registration_open"
  | "registration_closed"
  | "upcoming";

export interface TournamentDates {
  event_date: string;
  registration_deadline: string | null;
  bluegolf_url: string | null;
}

/**
 * Where a tournament stands on a given day (dates are YYYY-MM-DD).
 * A past event never invites registration; registration closes after its deadline.
 */
export function tournamentStatus(t: TournamentDates, today: string): TournamentStatus {
  if (t.event_date < today) return "completed";
  if (t.event_date === today) return "today";
  if (t.registration_deadline && today > t.registration_deadline) return "registration_closed";
  if (t.bluegolf_url) return "registration_open";
  return "upcoming";
}

export const STATUS_LABEL: Record<TournamentStatus, string> = {
  completed: "Completed",
  today: "Playing today",
  registration_open: "Registration open",
  registration_closed: "Registration closed",
  upcoming: "Coming up",
};

export type EventKind = "tournament" | "club_event" | "outside_event";

/** Label for calendar entries that are not BAGG tournaments; tournaments carry none. */
export const KIND_LABEL: Record<string, string> = {
  club_event: "Club event",
  outside_event: "Non-BAGG event",
};

/** The soonest BAGG tournament that is today or later; club and non-BAGG events are skipped. */
export function nextTournament<T extends { event_date: string; kind?: string }>(list: T[], today: string): T | null {
  const upcoming = list.filter((t) => t.event_date >= today && (t.kind ?? "tournament") === "tournament");
  upcoming.sort((a, b) => a.event_date.localeCompare(b.event_date));
  return upcoming[0] ?? null;
}

/** Past tournaments, most recent first. */
export function pastTournaments<T extends { event_date: string }>(list: T[], today: string): T[] {
  return list
    .filter((t) => t.event_date < today)
    .sort((a, b) => b.event_date.localeCompare(a.event_date));
}

export interface FlightWinner {
  flight: string;
  winner: string;
  score: string;
}

/**
 * Reads the winners text, one line per flight written as "Flight | Winner | Score".
 * The score is optional, and a line without "|" is shown as the winner alone.
 */
export function parseWinners(text: string): FlightWinner[] {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const parts = line.split("|").map((p) => p.trim());
      if (parts.length === 1) return { flight: "", winner: parts[0] ?? "", score: "" };
      return { flight: parts[0] ?? "", winner: parts[1] ?? "", score: parts.slice(2).join(" | ") };
    });
}

const FLIGHT_ORDER = ["nicklaus", "tiger", "mickelson"];

/** Club order for flights: Nicklaus, Tiger, Mickelson, then any others as entered. */
export function orderFlights(rows: FlightWinner[]): FlightWinner[] {
  const rank = (flight: string) => {
    const i = FLIGHT_ORDER.findIndex((name) => flight.toLowerCase().includes(name));
    return i === -1 ? FLIGHT_ORDER.length : i;
  };
  return rows
    .map((row, index) => ({ row, index }))
    .sort((a, b) => rank(a.row.flight) - rank(b.row.flight) || a.index - b.index)
    .map(({ row }) => row);
}

/**
 * Splits a score written as "-3 (69)" into the score to par (shown first),
 * the total strokes and any note such as "tie-break". Other scores stay whole.
 */
export function splitScore(score: string): { main: string; strokes: string; note: string } {
  const match = /^([+\-−]?\d+|E)\s*\((\d+)\)\s*,?\s*(.*)$/.exec(score.trim());
  if (!match) return { main: score.trim(), strokes: "", note: "" };
  return { main: match[1] ?? "", strokes: match[2] ?? "", note: match[3] ?? "" };
}
