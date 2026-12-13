import { orderFlights, parseWinners, splitScore } from "@/lib/tournaments";

/** Flight winners in club order, each with the score to par first and strokes second. */
export function WinnersList({ winners }: { winners: string }) {
  const rows = orderFlights(parseWinners(winners));
  if (rows.length === 0) return null;
  return (
    <ul className="mt-3 grid gap-1.5 sm:grid-cols-[repeat(auto-fit,minmax(11rem,1fr))] sm:gap-2">
      {rows.map((row, i) => {
        const score = splitScore(row.score);
        return (
          <li
            key={i}
            className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-lg border-l-[3px] border-gold bg-secondary px-3 py-1.5"
          >
            <span className="min-w-0">
              {row.flight ? (
                <span className="block text-[0.6875rem] font-semibold uppercase leading-tight tracking-wider text-muted-foreground">
                  {row.flight}
                  {score.note ? <span className="font-normal normal-case tracking-normal"> · {score.note}</span> : null}
                </span>
              ) : null}
              <span className="block truncate text-sm font-semibold text-foreground">{row.winner}</span>
            </span>
            {score.main ? (
              <span className="shrink-0 text-right leading-none">
                <span className="font-display text-lg font-semibold tabular-nums text-primary">{score.main}</span>
                {score.strokes ? (
                  <span className="ml-1 text-xs tabular-nums text-muted-foreground">({score.strokes})</span>
                ) : null}
              </span>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
