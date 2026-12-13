/** BAGG's season schedules on BlueGolf follow one address pattern per year. */
const FIRST_SEASON = 2021;
/** Years BlueGolf has no BAGG schedule page for. */
const MISSING_SEASONS: readonly number[] = [2023];

/** Seasons with a BlueGolf schedule, newest first, starting at the current year. */
export function scheduleSeasons(currentYear: number): number[] {
  const seasons: number[] = [];
  for (let year = currentYear; year >= FIRST_SEASON; year -= 1) {
    if (!MISSING_SEASONS.includes(year)) seasons.push(year);
  }
  return seasons;
}

export function scheduleUrl(year: number): string {
  const yy = String(year % 100).padStart(2, "0");
  return `https://ncgaclub.bluegolf.com/bluegolfw/ncgaclubbayareaggroup${yy}/schedule/index.htm`;
}

/** The season to show: the requested one when BlueGolf has it, otherwise the current year. */
export function pickSeason(requested: number | undefined, currentYear: number): number {
  return requested !== undefined && scheduleSeasons(currentYear).includes(requested) ? requested : currentYear;
}
