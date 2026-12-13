import { describe, expect, it } from "vitest";

import { finishMetrics, parsePlayerResults, rankMovement, seasonRanks } from "@/lib/standings";

const result = (place: string) => ({ date: "Feb 15", tournament: "Event", place, points: 0, scores: "" });

describe("POY finish metrics", () => {
  it("counts outright and tied firsts as wins", () => {
    expect(finishMetrics([result("1"), result("T1"), result("2")]).wins).toBe(2);
  });
  it("includes wins and tied tenth in top tens, but not eleventh", () => {
    expect(finishMetrics([result("1"), result("T1"), result("10"), result("T10"), result("11")]).topTens).toBe(4);
  });
  it("does not turn withdrawals or missing places into finishes", () => {
    expect(finishMetrics([result("WD"), result("DQ"), result(""), result("0"), result("1st")])).toEqual({ wins: 0, topTens: 0 });
  });
  it("matches Mir Baqar's nine finishes from the supplied screenshot", () => {
    const results = [6, 2, 8, 7, 4, 3, 5, 3, 5].map((place) => result(String(place)));
    expect(finishMetrics(results)).toEqual({ wins: 0, topTens: 9 });
  });
  it("reads organizer result lines and preserves score and decimal points", () => {
    expect(parsePlayerResults("Oct 17-18 | Desi Championship at BnB | 3 | 125 | 77-81--158\ninvalid\nFeb 15 | Event | T1 | 112.50 | 77")).toEqual([
      { date: "Oct 17-18", tournament: "Desi Championship at BnB", place: "3", points: 125, scores: "77-81--158" },
      { date: "Feb 15", tournament: "Event", place: "T1", points: 112.5, scores: "77" },
    ]);
  });
});
describe("POY ranking movement from the previous season", () => {
  it("reports places gained when the rank improved", () => {
    expect(rankMovement(8, 23)).toEqual({ kind: "up", places: 15 });
  });
  it("reports places lost when the rank dropped", () => {
    expect(rankMovement(23, 20)).toEqual({ kind: "down", places: 3 });
  });
  it("reports no change for the same rank", () => {
    expect(rankMovement(2, 2)).toEqual({ kind: "same" });
  });
  it("marks a player missing from the previous season as new", () => {
    expect(rankMovement(9, undefined)).toEqual({ kind: "new" });
  });
  it("has no comparison when the previous season was not copied", () => {
    const players = [{ season: 2024, player_key: "a", rank: 1 }];
    expect(seasonRanks(players, 2023)).toBeNull();
    expect(seasonRanks(players, 2024)?.get("a")).toBe(1);
  });
});
