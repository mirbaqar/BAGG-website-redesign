import { Search, Trophy } from "lucide-react";

import { formatFactor, formatIndexChange, type MipEntry, type RankedMip } from "@/lib/mip";

type Row = RankedMip<MipEntry & { id: string }>;

const COLUMNS = "grid-cols-[2rem_2.25rem_minmax(0,1fr)_4rem] sm:grid-cols-[3rem_2.25rem_minmax(0,1fr)_4.5rem_4.5rem_4.5rem_5rem]";

function Portrait({ name, photo, large = false }: { name: string; photo: string | undefined; large?: boolean }) {
  const size = large ? "size-20 rounded-2xl sm:size-24" : "size-9 rounded-full";
  if (photo) return <img src={photo} alt="" width={large ? 96 : 36} height={large ? 96 : 36} loading={large ? "eager" : "lazy"} decoding="async" className={`${size} shrink-0 bg-secondary object-cover ring-1 ring-border`} />;
  const initials = name.split(/\s+/).map((part) => part.charAt(0)).slice(0, 2).join("");
  return <span aria-hidden="true" className={`${size} grid shrink-0 place-items-center bg-secondary font-semibold text-primary ${large ? "text-2xl" : "text-xs"}`}>{initials}</span>;
}

function changeTone(change: number) {
  return change < 0 ? "text-primary" : change > 0 ? "text-destructive" : "text-muted-foreground";
}

export function MipSpotlight({ season, winners, photos }: { season: number; winners: Row[]; photos: Map<string, string> }) {
  return (
    <section aria-label={`${season} Most Improved Player`} className="space-y-3">
      {winners.map((winner) => (
        <div key={winner.id} data-testid="mip-winner" className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 rounded-2xl border border-gold/60 bg-gold/10 p-5 shadow-card sm:gap-6 sm:p-6">
          <Portrait name={winner.player_name} photo={photos.get(winner.player_name.toLowerCase())} large />
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.15em] text-primary"><Trophy className="size-4 shrink-0" aria-hidden="true" />{season} Most Improved Player</p>
            <h2 className="mt-1 truncate font-display text-2xl font-semibold sm:text-3xl">{winner.player_name}</h2>
            <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm">
              <div><dt className="text-xs text-muted-foreground">Handicap Index</dt><dd className="font-semibold tabular-nums">{winner.start_index.toFixed(1)} → {winner.end_index.toFixed(1)}</dd></div>
              <div><dt className="text-xs text-muted-foreground">Change</dt><dd className={`font-semibold tabular-nums ${changeTone(winner.change)}`}>{formatIndexChange(winner.change)}</dd></div>
              <div><dt className="text-xs text-muted-foreground">Improvement factor</dt><dd className="font-semibold tabular-nums">{formatFactor(winner.factor)}</dd></div>
            </dl>
          </div>
        </div>
      ))}
    </section>
  );
}

export function MipList({ rows, photos, query, onQuery }: { rows: Row[]; photos: Map<string, string>; query: string; onQuery: (query: string) => void }) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = rows.filter((row) => words.every((word) => row.player_name.toLowerCase().includes(word)));
  return (
    <div className="space-y-3">
      <label className="relative block max-w-sm">
        <span className="sr-only">Search players</span>
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <input type="search" value={query} onChange={(event) => onQuery(event.target.value)} placeholder="Search players" className="w-full rounded-full border border-border bg-card py-2 pl-9 pr-4 text-sm outline-hidden focus-visible:ring-3 focus-visible:ring-ring" />
      </label>
      <section aria-label="Most improved ranking" className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
        <div className={`grid ${COLUMNS} gap-2 bg-fairway px-4 py-3 text-xs font-semibold uppercase tracking-wider text-fairway-foreground`}>
          <span>#</span><span aria-hidden="true" /><span>Player</span><span className="hidden text-center sm:block">Start</span><span className="hidden text-center sm:block">End</span><span className="hidden text-center sm:block">Change</span><span className="text-right">Factor</span>
        </div>
        {shown.length > 0 ? (
          <ol className="divide-y divide-border">
            {shown.map((row) => (
              <li key={row.id} data-testid="mip-row" className={`grid ${COLUMNS} items-center gap-2 px-4 py-2.5 ${row.rank <= 3 ? "bg-gold/10" : ""}`}>
                <span className="text-sm font-semibold text-muted-foreground">{row.rank <= 3 ? <span className="flex items-center gap-1 text-primary"><Trophy className="size-3.5" aria-hidden="true" />{row.tied ? "T" : ""}{row.rank}</span> : `${row.tied ? "T" : ""}${row.rank}`}</span>
                <Portrait name={row.player_name} photo={photos.get(row.player_name.toLowerCase())} />
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold sm:text-base">{row.player_name}</span>
                  <span className="mt-0.5 block text-xs tabular-nums text-muted-foreground sm:hidden">{row.start_index.toFixed(1)} → {row.end_index.toFixed(1)} · <span className={changeTone(row.change)}>{formatIndexChange(row.change)}</span></span>
                </span>
                <span className="hidden text-center text-sm tabular-nums sm:block">{row.start_index.toFixed(1)}</span>
                <span className="hidden text-center text-sm tabular-nums sm:block">{row.end_index.toFixed(1)}</span>
                <span className={`hidden text-center text-sm font-semibold tabular-nums sm:block ${changeTone(row.change)}`}>{formatIndexChange(row.change)}</span>
                <span className="text-right font-display text-lg font-semibold tabular-nums text-primary">{formatFactor(row.factor)}</span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="px-4 py-6 text-sm text-muted-foreground">No player matches “{query}”.</p>
        )}
      </section>
    </div>
  );
}
