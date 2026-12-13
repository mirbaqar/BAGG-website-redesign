export type PlayerResult = { date: string; tournament: string; place: string; points: number; scores: string };

/** Organizer-editable format: Date | Tournament | Place | Points | Score. */
export function parsePlayerResults(text: string): PlayerResult[] {
  return text.split("\n").flatMap((line) => {
    const [date, tournament, place, points, scores] = line.split("|").map((part) => part.trim());
    if (!date || !tournament || !place || !points) return [];
    const value = Number(points.replaceAll(",", ""));
    if (!Number.isFinite(value)) return [];
    return [{ date, tournament, place, points: value, scores: scores ?? "" }];
  });
}

export function finishMetrics(results: PlayerResult[]) {
  let wins = 0;
  let topTens = 0;
  for (const result of results) {
    const match = /^(?:T\s*)?([1-9]\d*)$/i.exec(result.place.trim());
    if (!match) continue;
    const place = Number(match[1]);
    if (place === 1) wins++;
    if (place <= 10) topTens++;
  }
  return { wins, topTens };
}

export function formatPoints(points: number) {
  return points.toLocaleString("en-US", { maximumFractionDigits: 2 });
}