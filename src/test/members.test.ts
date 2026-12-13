import { describe, expect, it } from "vitest";

import { matchesMember, memberCareer, sortMembers, type StandingRow } from "@/lib/members";

const row = (season: number, player_key: string, rank: number, points: number, results: string): StandingRow => ({ season, player_key, rank, events_played: results.split("\n").filter(Boolean).length, points, results, details_available: true });

const standings = [
  row(2026, "mir", 8, 815, "Feb 15 | Desi Masters | 6 | 82 | 80\nMar 29 | Zinnabar | 2 | 125 | 69"),
  row(2025, "mir", 23, 407.5, "Feb 1 | Open | T1 | 175 | 72\nMar 1 | Classic | 14 | 20 | 90\nApr 1 | MIP points | — | 30 | "),
  row(2025, "other", 23, 407.5, ""),
  row(2026, "other", 1, 1017, "Feb 15 | Desi Masters | 1 | 175 | 70"),
];

describe("Member tournament history", () => {
  it("adds up a member's seasons, newest first", () => {
    const career = memberCareer("mir", standings);
    expect(career.seasons.map((s) => s.season)).toEqual([2026, 2025]);
    expect(career).toMatchObject({ events: 5, wins: 1, topTens: 3, points: 1222.5, best: { rank: 8, season: 2026 } });
  });
  it("marks a shared rank as tied", () => {
    const career = memberCareer("mir", standings);
    expect(career.seasons.map((s) => s.tied)).toEqual([false, true]);
  });
  it("shows no history for a member without a BlueGolf player record", () => {
    expect(memberCareer(null, standings)).toMatchObject({ seasons: [], events: 0, wins: 0, best: null });
    expect(memberCareer("nobody", standings).seasons).toEqual([]);
  });
});

describe("Member search", () => {
  const member = { first_name: "Mir", last_name: "Baqar", email: "mir@example.com", mobile: "(408) 555-0199", handicap_id: "739153" };
  it("finds by any part of the name in any order, ignoring case", () => {
    expect(matchesMember(member, "baq")).toBe(true);
    expect(matchesMember(member, "BAQAR mir")).toBe(true);
    expect(matchesMember(member, "mir khan")).toBe(false);
  });
  it("finds by email, Handicap ID and phone digits when those are available", () => {
    expect(matchesMember(member, "example.com")).toBe(true);
    expect(matchesMember(member, "7391")).toBe(true);
    expect(matchesMember(member, "408-555")).toBe(true);
  });
  it("does not match private details that were not provided", () => {
    const visitorView = { first_name: "Mir", last_name: "Baqar" };
    expect(matchesMember(visitorView, "7391")).toBe(false);
    expect(matchesMember(visitorView, "408")).toBe(false);
    expect(matchesMember(visitorView, "")).toBe(true);
  });
});

describe("Member sorting", () => {
  const make = (first_name: string, last_name: string, handicap_index: number | null, key: string | null) => ({ first_name, last_name, handicap_index, career: memberCareer(key, standings) });
  const list = [make("Zed", "Zaman", null, null), make("Mir", "Baqar", 15.3, "mir"), make("Al", "Other", 21.7, "other")];
  it("sorts by last name by default", () => {
    expect(sortMembers(list, "name").map((m) => m.last_name)).toEqual(["Baqar", "Other", "Zaman"]);
  });
  it("puts the lowest index first and members without an index last", () => {
    expect(sortMembers(list, "index").map((m) => m.last_name)).toEqual(["Baqar", "Other", "Zaman"]);
  });
  it("sorts by total points across seasons", () => {
    expect(sortMembers(list, "points").map((m) => m.last_name)).toEqual(["Other", "Baqar", "Zaman"]);
  });
});
