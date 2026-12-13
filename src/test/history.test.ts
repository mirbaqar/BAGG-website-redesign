import { describe, expect, it } from "vitest";

import { groupSeasons, missingSeasons, searchResults, type PastResult } from "@/lib/history";

const row = (season: number, sort_order: number, name: string, winner: string, category = "tournament", course = ""): PastResult => ({
  id: `${season}-${sort_order}`, season, sort_order, name, winner, category, course, date_label: "", format: "", major: false, note: "",
});

const rows = [
  row(2017, 3, "The Opener", "Yasser Khan", "tournament", "Santa Teresa"),
  row(2018, 2, "Most Improved Player", "Asad Akram", "award"),
  row(2018, 4, "The Masters", "Ahmed Shah", "tournament", "Poppy Hills"),
  row(2018, 1, "Player of the Year", "Yasser Khan", "award"),
  row(2006, 1, "DESI Masters", "Faisal Jeddy"),
];

describe("past tournaments and winners", () => {
  it("lists seasons newest first with awards apart from tournaments", () => {
    const seasons = groupSeasons(rows);
    expect(seasons.map((s) => s.season)).toEqual([2018, 2017, 2006]);
    expect(seasons[0]?.awards.map((a) => a.name)).toEqual(["Player of the Year", "Most Improved Player"]);
    expect(seasons[0]?.events.map((e) => e.name)).toEqual(["The Masters"]);
  });

  it("finds a player's wins and awards by name, ignoring case", () => {
    expect(searchResults(rows, "yasser").map((r) => r.name)).toEqual(["The Opener", "Player of the Year"]);
    expect(searchResults(rows, "masters 2018").map((r) => r.winner)).toEqual(["Ahmed Shah"]);
    expect(searchResults(rows, "poppy")).toHaveLength(1);
    expect(searchResults(rows, "  ")).toHaveLength(rows.length);
  });

  it("names the years with no recorded results", () => {
    expect(missingSeasons([2006, 2007, 2009, 2021], 2024)).toEqual(["2008", "2010–2020", "2022–2024"]);
    expect(missingSeasons([2020, 2021], 2021)).toEqual([]);
  });
});
