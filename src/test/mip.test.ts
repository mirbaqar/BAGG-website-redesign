import { describe, expect, it } from "vitest";

import { formatFactor, formatIndexChange, improvementFactor, mipSeasonHighlights, mipSeasons, mipTrends, rankImproved } from "@/lib/mip";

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

describe("Most Improved Player year over year", () => {
  // Figures from the 2024, 2025 and 2026 NCGA reports.
  const rows = [
    entry("Samir Qureshi", 27.0, 25.5, 2024), entry("Samir Qureshi", 26.0, 22.9, 2025), entry("Samir Qureshi", 22.5, 21.5, 2026),
    entry("Imran Rizvi", 18.9, 14.0, 2024), entry("Imran Rizvi", 14.0, 14.5, 2025), entry("Imran Rizvi", 14.6, 15.0, 2026),
    entry("Amer Ather", 11.6, 14.2, 2024), entry("Amer Ather", 14.2, 15.8, 2025), entry("Amer Ather", 15.8, 10.4, 2026),
    entry("Waseem Ahmad", 22.7, 20.0, 2025), entry("Waseem Ahmad", 20.0, 20.0, 2026),
  ];
  it("counts seasons in a row with a lower index and the index change since the first of them", () => {
    const samir = mipTrends(rows, 2026).get("samir qureshi");
    expect(samir?.streak).toBe(3);
    expect(samir?.since).toEqual({ season: 2024, change: -5.5 });
    expect(mipTrends(rows, 2026).get("amer ather")?.streak).toBe(1);
    expect(mipTrends(rows, 2026).get("imran rizvi")?.streak).toBe(0);
  });
  it("compares the ranking with the previous season and remembers earlier winners", () => {
    const trends = mipTrends(rows, 2026);
    expect(trends.get("amer ather")?.movement).toEqual({ kind: "up", places: 3 });
    expect(trends.get("amer ather")?.previousRank).toBe(4);
    expect(trends.get("imran rizvi")?.titles).toEqual([2024]);
    expect(trends.get("imran rizvi")?.movement).toEqual({ kind: "down", places: 1 });
    expect(mipTrends(rows, 2025).get("waseem ahmad")?.movement).toEqual({ kind: "new" });
  });
  it("looks back only, so the first stored season has nothing to compare", () => {
    const first = mipTrends(rows, 2024).get("samir qureshi");
    expect(first).toEqual({ movement: null, previousRank: undefined, streak: 1, since: null, titles: [] });
    expect(mipSeasonHighlights(rankImproved(rows, 2024), mipTrends(rows, 2024), 2024)).toEqual([]);
  });
  it("picks the season talking points", () => {
    const highlights = mipSeasonHighlights(rankImproved(rows, 2026), mipTrends(rows, 2026), 2026);
    expect(highlights.map((item) => [item.id, item.value, item.names])).toEqual([
      ["streak", "3 seasons in a row", ["Samir Qureshi"]],
      ["drop", "−5.5", ["Samir Qureshi"]],
      ["climb", "▲ 3 places", ["Amer Ather"]],
    ]);
    expect(highlights[1]?.label).toBe("Biggest index drop since 2024");
  });
});
