import { Trophy } from "lucide-react";

import { parseWinners } from "@/lib/tournaments";

/** Flight winners with their final scores, one row per flight. */
export function WinnersList({ winners }: { winners: string }) {
  const rows = parseWinners(winners);
  if (rows.length === 0) return null;
  return (
    <div className="mt-3 rounded-xl bg-accent px-3 py-2 text-accent-foreground">
      <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest">
        <Trophy className="size-3.5 shrink-0" aria-hidden="true" />
        {rows.length > 1 ? "Winners" : "Winner"}
      </p>
      <ul className="mt-1 divide-y divide-accent-foreground/10 text-sm">
        {rows.map((row, i) => (
          <li key={i} className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-3 py-1.5">
            <span className="min-w-0">
              {row.flight ? <span className="block text-xs opacity-75">{row.flight}</span> : null}
              <span className="font-semibold">{row.winner}</span>
            </span>
            {row.score ? <span className="shrink-0 text-right font-medium tabular-nums">{row.score}</span> : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
