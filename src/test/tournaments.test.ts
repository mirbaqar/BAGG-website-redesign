import { describe, expect, it } from "vitest";

import { nextTournament, pastTournaments, tournamentStatus } from "@/lib/tournaments";

const base = { registration_deadline: null, bluegolf_url: "https://bluegolf.example/event" };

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
    expect(parseWinners("Tiger | Ayaz Khan | 65 (-6)\n\nNicklaus | Abid Akbar | 70 (-1)")).toEqual([
      { flight: "Tiger", winner: "Ayaz Khan", score: "65 (-6)" },
      { flight: "Nicklaus", winner: "Abid Akbar", score: "70 (-1)" },
    ]);
  });

  it("keeps a plain line as the winner and allows a missing score", async () => {
    const { parseWinners } = await import("@/lib/tournaments");
    expect(parseWinners("South Bay")).toEqual([{ flight: "", winner: "South Bay", score: "" }]);
    expect(parseWinners("Tiger | Ayaz Khan")).toEqual([{ flight: "Tiger", winner: "Ayaz Khan", score: "" }]);
  });
});
