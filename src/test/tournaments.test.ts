import { describe, expect, it } from "vitest";

import { nextTournament, pastTournaments, tournamentAction, tournamentDays, tournamentEndDate, tournamentFees, tournamentStatus } from "@/lib/tournaments";

const base = { registration_deadline: null, bluegolf_url: "https://bluegolf.example/event" };

describe("tournament title action", () => {
  const future = { event_date: "2027-03-20", bluegolf_url: null, results_url: null };
  it("keeps registration inactive until an organizer enters a link", () => {
    expect(tournamentAction(future, "2026-12-16")).toEqual({ label: "Registration Not Open", href: null });
  });
  it("activates registration when a link is entered", () => {
    expect(tournamentAction({ ...future, bluegolf_url: base.bluegolf_url }, "2026-12-16")).toEqual({ label: "Register", href: base.bluegolf_url });
  });
  it("uses results as soon as a results link exists, even before the event", () => {
    expect(tournamentAction({ ...future, bluegolf_url: base.bluegolf_url, results_url: "https://bluegolf.example/results" }, "2026-12-16")).toEqual({ label: "Results", href: "https://bluegolf.example/results" });
  });
  it("switches past events to Results with the existing BlueGolf link as fallback", () => {
    expect(tournamentAction({ ...future, bluegolf_url: base.bluegolf_url }, "2027-03-21")).toEqual({ label: "Results", href: base.bluegolf_url });
  });
  it("does not invent a results link for a past event without one", () => {
    expect(tournamentAction(future, "2027-03-21")).toEqual({ label: "Results", href: null });
  });
  it("does not switch to Results before the day of play has passed", () => {
    expect(tournamentAction({ ...future, bluegolf_url: base.bluegolf_url }, "2027-03-20")).toEqual({ label: "Register", href: base.bluegolf_url });
  });
});

describe("two-day Major display", () => {
  it("lists both Coyote Creek days with their respective courses and tee times", () => {
    expect(tournamentDays({ event_date: "2027-09-25", details: "Played September 25 – 26, 2027. Day 1 on the Valley Course (first tee 8:00 AM), day 2 on the Tournament Course (first tee 10:00 AM). Tee times are tentative." })).toEqual([
      { day: 1, date: "2027-09-25", course: "Valley Course", teeTime: "8:00 AM", tentativeTeeTime: true },
      { day: 2, date: "2027-09-26", course: "Tournament Course", teeTime: "10:00 AM", tentativeTeeTime: true },
    ]);
  });

  it("does not split ordinary entries or long-running leagues", () => {
    expect(tournamentDays({ event_date: "2027-03-20", details: null })).toEqual([]);
    expect(tournamentDays({ event_date: "2026-01-10", details: "Played January 10 – April 12, 2026." })).toEqual([]);
  });
});

describe("multi-day event dates", () => {
  it("shows the CC Cup through its last listed day", () => {
    expect(tournamentEndDate({ event_date: "2027-09-09", details: "Three-day event within September 9 – 12, 2027; exact playing days and venue to be announced." })).toBe("2027-09-12");
  });

  it("keeps single-day events and long-running leagues on one date", () => {
    expect(tournamentEndDate({ event_date: "2027-03-20", details: null })).toBeNull();
    expect(tournamentEndDate({ event_date: "2026-01-10", details: "Played January 10 – April 12, 2026." })).toBeNull();
  });
});

describe("tournament status", () => {
  it("never invites registration for a tournament that has been played", () => {
    expect(tournamentStatus({ ...base, event_date: "2026-11-01" }, "2026-12-12")).toBe("completed");
  });

  it("closes registration the day after the deadline", () => {
    const t = { ...base, event_date: "2027-03-20", registration_deadline: "2027-03-10" };
    expect(tournamentStatus(t, "2027-03-10")).toBe("registration_open");
    expect(tournamentStatus(t, "2027-03-11")).toBe("registration_closed");
  });

  it("marks the day of play", () => {
    expect(tournamentStatus({ ...base, event_date: "2027-03-20" }, "2027-03-20")).toBe("today");
  });

  it("shows a tournament without a BlueGolf link as coming up, not open", () => {
    expect(tournamentStatus({ ...base, bluegolf_url: null, event_date: "2027-03-20" }, "2027-01-01")).toBe(
      "upcoming",
    );
  });
});

describe("next tournament among other calendar entries", () => {
  it("skips club events and non-BAGG events", () => {
    const calendar = [
      { event_date: "2027-08-14", kind: "outside_event" },
      { event_date: "2027-09-25", kind: "tournament" },
      { event_date: "2027-12-04", kind: "club_event" },
    ];
    expect(nextTournament(calendar, "2027-08-02")).toEqual({ event_date: "2027-09-25", kind: "tournament" });
    expect(nextTournament(calendar, "2027-10-01")).toBeNull();
  });
});

describe("next tournament", () => {
  const list = [{ event_date: "2027-05-01" }, { event_date: "2026-10-01" }, { event_date: "2027-02-14" }];

  it("is the soonest one not yet played", () => {
    expect(nextTournament(list, "2026-12-12")?.event_date).toBe("2027-02-14");
  });

  it("is empty once the season is over", () => {
    expect(nextTournament(list, "2027-06-01")).toBeNull();
  });

  it("lists past tournaments most recent first", () => {
    expect(pastTournaments(list, "2027-03-01").map((t) => t.event_date)).toEqual(["2027-02-14", "2026-10-01"]);
  });
});

describe("flight winners", () => {
  it("reads one winner per flight with the final score", async () => {
    const { parseWinners } = await import("@/lib/tournaments");
    expect(parseWinners("Tiger | Ayaz Khan | -6 (65)\n\nNicklaus | Abid Akbar | -1 (70)")).toEqual([
      { flight: "Tiger", winner: "Ayaz Khan", score: "-6 (65)" },
      { flight: "Nicklaus", winner: "Abid Akbar", score: "-1 (70)" },
    ]);
  });

  it("keeps a plain line as the winner and allows a missing score", async () => {
    const { parseWinners } = await import("@/lib/tournaments");
    expect(parseWinners("South Bay")).toEqual([{ flight: "", winner: "South Bay", score: "" }]);
    expect(parseWinners("Tiger | Ayaz Khan")).toEqual([{ flight: "Tiger", winner: "Ayaz Khan", score: "" }]);
  });
});

describe("results display", () => {
  it("lists flights as Nicklaus, Tiger, Mickelson, then the rest as entered", async () => {
    const { orderFlights, parseWinners } = await import("@/lib/tournaments");
    const rows = orderFlights(parseWinners("Mickelson | A | E (72)\nYoung Turks | B | +3 (75)\nNicklaus | C | +2 (74)\nFaldo | E | +7 (79)\nTiger | D | -1 (71)"));
    expect(rows.map((r) => r.flight)).toEqual(["Nicklaus", "Tiger", "Mickelson", "Young Turks", "Faldo"]);
  });

  it("shows the score to par first and strokes second", async () => {
    const { splitScore } = await import("@/lib/tournaments");
    expect(splitScore("-3 (69)")).toEqual({ main: "-3", strokes: "69", note: "" });
    expect(splitScore("+10 (154)")).toEqual({ main: "+10", strokes: "154", note: "" });
    expect(splitScore("E (72), tie-break")).toEqual({ main: "E", strokes: "72", note: "tie-break" });
    expect(splitScore("13 pts")).toEqual({ main: "13 pts", strokes: "", note: "" });
  });
});

describe("tournament fees", () => {
  it("shows one estimated fee for a single-day event", () => {
    expect(tournamentFees({ fee: "175" })).toEqual(["175"]);
  });

  it("splits a two-day event into one fee per day", () => {
    expect(tournamentFees({ fee: "105 / 130" })).toEqual(["105", "130"]);
  });

  it("shows no fee when the field is blank, TBD, or not a number", () => {
    expect(tournamentFees({ fee: null })).toEqual([]);
    expect(tournamentFees({ fee: "" })).toEqual([]);
    expect(tournamentFees({ fee: "TBD" })).toEqual([]);
  });
});
