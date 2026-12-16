import { describe, expect, it } from "vitest";

import { buildTournamentCalendar, foldCalendarLine, type CalendarTournament } from "@/lib/calendar";

const base: CalendarTournament = {
  id: "event-123",
  name: "BAGG Open",
  event_date: "2027-03-20",
  course: "Wente Vineyards",
  city: "Livermore, CA",
  format: "Scramble",
  details: "First tee 9:30 AM.",
  kind: "tournament",
  tentative: false,
  bluegolf_url: null,
  results_url: null,
  created_at: "2026-12-01T12:00:00.000Z",
  updated_at: "2026-12-15T12:00:00.000Z",
};

function render(tournament: CalendarTournament): string {
  return buildTournamentCalendar([tournament], {
    generatedAt: new Date("2026-12-16T00:38:00.000Z"),
    siteUrl: "https://bagg.rocks",
  });
}

describe("BAGG calendar subscription", () => {
  it("uses a stable event id and an exclusive next-day end for all-day events", () => {
    const calendar = render(base);
    expect(calendar).toContain("UID:event-123@bagg.rocks");
    expect(calendar).toContain("DTSTART;VALUE=DATE:20270320");
    expect(calendar).toContain("DTEND;VALUE=DATE:20270321");
    expect(calendar).toContain("DTSTAMP:20261216T003800Z");
    expect(calendar).toContain("LAST-MODIFIED:20261215T120000Z");
    expect(calendar).toContain("URL:https://bagg.rocks/tournaments?season=2027#season-schedule");
  });

  it("labels tentative and non-BAGG entries in the event itself", () => {
    const calendar = render({
      ...base,
      name: "MD Foundation Charity",
      kind: "outside_event",
      tentative: true,
    });
    expect(calendar).toContain("SUMMARY:Tentative: MD Foundation Charity (Non-BAGG event)");
    expect(calendar).toContain("STATUS:TENTATIVE");
    expect(calendar).toContain("Tentative: the date\\, course and tee time may change.");
  });

  it("carries multi-day events through the last listed day", () => {
    const calendar = render({
      ...base,
      event_date: "2027-09-09",
      details:
        "Three-day event within September 9 – 12, 2027; exact playing days and venue to be announced.",
    });
    expect(calendar).toContain("DTSTART;VALUE=DATE:20270909");
    expect(calendar).toContain("DTEND;VALUE=DATE:20270913");
  });

  it("escapes calendar text and keeps public links in the description", () => {
    const calendar = render({
      ...base,
      name: "A, B; C\\D",
      bluegolf_url: "https://bluegolf.example/event",
    });
    expect(calendar).toContain("SUMMARY:A\\, B\\; C\\\\D");
    expect(calendar.replace(/\r\n /g, "")).toContain("BlueGolf: https://bluegolf.example/event");
  });

  it("folds long UTF-8 lines to at most 75 bytes", () => {
    const folded = foldCalendarLine(`DESCRIPTION:${" golf".repeat(30)}⛳`);
    for (const line of folded.split("\r\n")) {
      expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
    }
    expect(folded.replace(/\r\n /g, "")).toBe(`DESCRIPTION:${" golf".repeat(30)}⛳`);
  });
});
