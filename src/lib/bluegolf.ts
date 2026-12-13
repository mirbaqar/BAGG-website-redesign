/** Years BlueGolf has no BAGG schedule page for. */
const MISSING_SEASONS: readonly number[] = [2023];

/** Seasons offered on the Tournaments page: the current year and the one before it. */
export function scheduleSeasons(currentYear: number): number[] {
  return [currentYear, currentYear - 1].filter((year) => !MISSING_SEASONS.includes(year));
}

/** BAGG's season schedules on BlueGolf follow one address pattern per year. */
export function scheduleUrl(year: number): string {
  const yy = String(year % 100).padStart(2, "0");
  return `https://ncgaclub.bluegolf.com/bluegolfw/ncgaclubbayareaggroup${yy}/schedule/index.htm`;
}
