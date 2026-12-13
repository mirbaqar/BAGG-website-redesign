import { describe, expect, it } from "vitest";

import { pickSeason, scheduleSeasons, scheduleUrl } from "@/lib/bluegolf";

describe("BlueGolf season schedule", () => {
  it("defaults to the current year's schedule", () => {
    expect(pickSeason(undefined, 2026)).toBe(2026);
    expect(scheduleUrl(2026)).toBe(
      "https://ncgaclub.bluegolf.com/bluegolfw/ncgaclubbayareaggroup26/schedule/index.htm",
    );
  });

  it("offers previous years, newest first, skipping years BlueGolf has no page for", () => {
    expect(scheduleSeasons(2026)).toEqual([2026, 2025, 2024, 2022, 2021]);
  });

  it("falls back to the current year for a season that is not offered", () => {
    expect(pickSeason(2025, 2026)).toBe(2025);
    expect(pickSeason(2023, 2026)).toBe(2026);
    expect(pickSeason(2030, 2026)).toBe(2026);
  });
});
