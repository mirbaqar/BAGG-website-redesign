import { describe, expect, it } from "vitest";

import { formatFactor, formatIndexChange, improvementFactor, mipSeasons, rankImproved } from "@/lib/mip";

const entry = (player_name: string, start_index: number, end_index: number, season = 2026) => ({ season, player_name, start_index, end_index });

describe("Most Improved Player", () => {
  it("adds 12 to both indexes and divides start by end, as in the 2026 NCGA report", () => {
    expect(formatFactor(improvementFactor(15.8, 10.4))).toBe("1.241");
    expect(formatFactor(improvementFactor(13.7, 16.8))).toBe("0.892");
    expect(formatFactor(improvementFactor(15.5, 15.5))).toBe("1.000");
  });
  it("puts the highest improvement factor first", () => {
    const ranked = rankImproved([entry("Ali Saeed", 17.0, 12.3), entry("Atif Kazmi", 8.4, 10.5), entry("Amer Ather", 15.8, 10.4)], 2026);
    expect(ranked.map((row) => [row.rank, row.player_name])).toEqual([[1, "Amer Ather"], [2, "Ali Saeed"], [3, "Atif Kazmi"]]);
  });
  it("separates players whose rounded factors look the same", () => {
    const ranked = rankImproved([entry("Taqi Hasan", 20.2, 18.7), entry("Hassan Firzok", 2.9, 2.2)], 2026);
    expect(ranked.map((row) => [row.rank, row.player_name, row.tied])).toEqual([[1, "Hassan Firzok", false], [2, "Taqi Hasan", false]]);
  });
  it("gives equal factors the same place and skips the next one", () => {
    const ranked = rankImproved([entry("Mir Baqar", 15.5, 15.5), entry("Faisal Jeddy", 13.1, 13.1), entry("Yasser Khan", 28.6, 28.7), entry("Amer Ather", 15.8, 10.4)], 2026);
    expect(ranked.map((row) => [row.rank, row.tied])).toEqual([[1, false], [2, true], [2, true], [4, false]]);
  });
  it("ranks only the chosen season and lists seasons newest first", () => {
    const rows = [entry("A", 10, 9, 2026), entry("B", 10, 8, 2027)];
    expect(rankImproved(rows, 2026).map((row) => row.player_name)).toEqual(["A"]);
    expect(mipSeasons(rows)).toEqual([2027, 2026]);
  });
  it("shows an index drop with a minus sign", () => {
    const [row] = rankImproved([entry("Amer Ather", 15.8, 10.4)], 2026);
    expect(formatIndexChange(row?.change ?? 0)).toBe("−5.4");
    expect(formatIndexChange(2.1)).toBe("+2.1");
    expect(formatIndexChange(0)).toBe("0.0");
  });
});
