import { KIND_LABEL, tournamentDays, tournamentEndDate } from "@/lib/tournaments";

export interface CalendarTournament {
  id: string;
  name: string;
  event_date: string;
  course: string;
  city: string;
  format: string;
  details: string;
  kind: string;
  tentative: boolean;
  bluegolf_url: string | null;
  results_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface CalendarOptions {
  generatedAt: Date;
  siteUrl: string;
}

function escapeText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\r\n|\r|\n/g, "\\n")
    .replace(/([,;])/g, "\\$1");
}

/** Fold content lines to the iCalendar limit without splitting a UTF-8 character. */
export function foldCalendarLine(line: string): string {
  const encoder = new TextEncoder();
  const parts = [""];
  let bytes = 0;
  let limit = 75;

  for (const character of line) {
    const size = encoder.encode(character).length;
    if (bytes + size > limit) {
      parts.push(character);
      bytes = size;
      limit = 74; // The leading space on a continuation line counts toward its 75 bytes.
    } else {
      const index = parts.length - 1;
      parts[index] = (parts[index] ?? "") + character;
      bytes += size;
    }
  }

  return parts.join("\r\n ");
}

function compactDate(value: string): string | null {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) ? value.replace(/-/g, "") : null;
}

function nextDate(value: string): string | null {
  if (!compactDate(value)) return null;
  const date = new Date(`${value}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
}

function timestamp(date: Date): string {
  return date
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}Z$/, "Z");
}

function optionalTimestamp(value: string): string | null {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : timestamp(date);
}

/** Build a public, self-updating iCalendar feed with stable event identities. */
export function buildTournamentCalendar(
  tournaments: CalendarTournament[],
  options: CalendarOptions,
): string {
  const siteUrl = options.siteUrl.replace(/\/+$/, "");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//BAGG//Tournament Schedule//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${escapeText("BAGG Tournament Schedule")}`,
    `X-WR-CALDESC:${escapeText("BAGG tournaments, club events and listed non-BAGG events.")}`,
    "X-WR-TIMEZONE:America/Los_Angeles",
    "REFRESH-INTERVAL;VALUE=DURATION:PT6H",
    "X-PUBLISHED-TTL:PT6H",
  ];

  for (const tournament of tournaments) {
    const start = compactDate(tournament.event_date);
    if (!start) continue;

    const days = tournamentDays(tournament);
    const lastDay = days.at(-1)?.date ?? tournamentEndDate(tournament) ?? tournament.event_date;
    const end = compactDate(nextDate(lastDay) ?? "");
    if (!end) continue;

    const kindLabel = KIND_LABEL[tournament.kind];
    const summary = `${tournament.tentative ? "Tentative: " : ""}${tournament.name}${kindLabel ? ` (${kindLabel})` : ""}`;
    const location = [tournament.course, tournament.city].filter(Boolean).join(", ");
    const description = [
      tournament.tentative ? "Tentative: the date, course and tee time may change." : null,
      kindLabel,
      tournament.format ? `Format: ${tournament.format}` : null,
      tournament.details || null,
      tournament.bluegolf_url ? `BlueGolf: ${tournament.bluegolf_url}` : null,
      tournament.results_url && tournament.results_url !== tournament.bluegolf_url
        ? `Results: ${tournament.results_url}`
        : null,
    ]
      .filter((part): part is string => Boolean(part))
      .join("\n");
    const created = optionalTimestamp(tournament.created_at);
    const modified = optionalTimestamp(tournament.updated_at);

    lines.push(
      "BEGIN:VEVENT",
      `UID:${escapeText(`${tournament.id}@bagg.rocks`)}`,
      `DTSTAMP:${timestamp(options.generatedAt)}`,
      `DTSTART;VALUE=DATE:${start}`,
      `DTEND;VALUE=DATE:${end}`,
      `SUMMARY:${escapeText(summary)}`,
      `LOCATION:${escapeText(location)}`,
      `DESCRIPTION:${escapeText(description)}`,
      `URL:${escapeText(`${siteUrl}/tournaments?season=${tournament.event_date.slice(0, 4)}#season-schedule`)}`,
      `STATUS:${tournament.tentative ? "TENTATIVE" : "CONFIRMED"}`,
    );
    if (created) lines.push(`CREATED:${created}`);
    if (modified) lines.push(`LAST-MODIFIED:${modified}`);
    lines.push("END:VEVENT");
  }

  lines.push("END:VCALENDAR");
  return `${lines.map(foldCalendarLine).join("\r\n")}\r\n`;
}
