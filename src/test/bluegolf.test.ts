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

  it("offers the current year first, then previous years, skipping years BlueGolf has no page for", () => {
    expect(scheduleSeasons(2026)).toEqual([2026, 2025, 2024, 2022, 2021]);
  });
});
