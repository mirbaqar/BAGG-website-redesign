import { describe, expect, it } from "vitest";

import { scheduleSeasons, scheduleUrl } from "@/lib/bluegolf";

describe("BlueGolf season schedule", () => {
  it("links each year to its BlueGolf schedule", () => {
    expect(scheduleUrl(2026)).toBe(
      "https://ncgaclub.bluegolf.com/bluegolfw/ncgaclubbayareaggroup26/schedule/index.htm",
    );
    expect(scheduleUrl(2025)).toBe(
      "https://ncgaclub.bluegolf.com/bluegolfw/ncgaclubbayareaggroup25/schedule/index.htm",
    );
  });

  it("offers only the current year and the year before it", () => {
    expect(scheduleSeasons(2026)).toEqual([2026, 2025]);
    expect(scheduleSeasons(2027)).toEqual([2027, 2026]);
  });

  it("adds a later year once it has calendar entries", () => {
    expect(scheduleSeasons(2026, [2027, 2027, 2026, 2025])).toEqual([2027, 2026, 2025]);
  });

  it("skips a previous year BlueGolf has no page for", () => {
    expect(scheduleSeasons(2024)).toEqual([2024]);
  });
});
