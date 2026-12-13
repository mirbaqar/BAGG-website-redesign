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

/** The soonest tournament that is today or later. */
export function nextTournament<T extends { event_date: string }>(list: T[], today: string): T | null {
  const upcoming = list.filter((t) => t.event_date >= today);
  upcoming.sort((a, b) => a.event_date.localeCompare(b.event_date));
  return upcoming[0] ?? null;
}

/** Past tournaments, most recent first. */
export function pastTournaments<T extends { event_date: string }>(list: T[], today: string): T[] {
  return list
    .filter((t) => t.event_date < today)
    .sort((a, b) => b.event_date.localeCompare(a.event_date));
}
