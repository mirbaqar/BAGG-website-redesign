import { Trophy } from "lucide-react";

import { formatFactor, formatIndexChange, mipKey, type MipEntry, type MipSeasonHighlight, type MipTrend, type RankedMip } from "@/lib/mip";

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

function movementText(trend: MipTrend, previousSeason: number) {
  const move = trend.movement;
  if (!move) return null;
  if (move.kind === "new") return <span>Not listed in {previousSeason}</span>;
  if (move.kind === "same") return <span>Same place as {previousSeason}</span>;
  const up = move.kind === "up";
  return (
    <span className={`font-semibold tabular-nums ${up ? "text-primary" : "text-destructive"}`}>
      <span aria-hidden="true">{up ? "▲" : "▼"}</span> {move.places}<span className="sr-only">{up ? " places up" : " places down"}</span> <span className="font-normal text-muted-foreground">vs {previousSeason}</span>
    </span>
  );
}

/** The player's year-over-year line: ranking movement, multi-year index change, improving run and earlier titles. */
function TrendLine({ trend, season }: { trend: MipTrend | undefined; season: number }) {
  if (!trend) return null;
  const movement = movementText(trend, season - 1);
  if (!movement && !trend.since && trend.streak < 2 && trend.titles.length === 0) return null;
  return (
    <span data-testid="mip-trend" className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
      {movement}
      {trend.since ? <span><span className={`font-semibold tabular-nums ${changeTone(trend.since.change)}`}>{formatIndexChange(trend.since.change)}</span> since {trend.since.season}</span> : null}
      {trend.streak >= 2 ? <span className="rounded-full bg-primary/10 px-2 py-0.5 font-semibold text-primary">Improved {trend.streak} years running</span> : null}
      {trend.titles.map((year) => <span key={year} className="inline-flex items-center gap-1 rounded-full bg-gold/25 px-2 py-0.5 font-semibold text-foreground"><Trophy className="size-3" aria-hidden="true" />{year} winner</span>)}
    </span>
  );
}

export function MipSpotlight({ season, winners, photos, trends }: { season: number; winners: Row[]; photos: Map<string, string>; trends: Map<string, MipTrend> }) {
  return (
    <section aria-label={`${season} Most Improved Player`} className="space-y-3">
      {winners.map((winner) => {
        const trend = trends.get(mipKey(winner.player_name));
        return (
          <div key={winner.id} data-testid="mip-winner" className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 rounded-2xl border border-gold/60 bg-gold/10 p-5 shadow-card sm:gap-6 sm:p-6">
            <Portrait name={winner.player_name} photo={photos.get(mipKey(winner.player_name))} large />
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.15em] text-primary"><Trophy className="size-4 shrink-0" aria-hidden="true" />{season} Most Improved Player</p>
              <h2 className="mt-1 truncate font-display text-2xl font-semibold sm:text-3xl">{winner.player_name}</h2>
              <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm">
                <div><dt className="text-xs text-muted-foreground">Handicap Index</dt><dd className="font-semibold tabular-nums">{winner.start_index.toFixed(1)} → {winner.end_index.toFixed(1)}</dd></div>
                <div><dt className="text-xs text-muted-foreground">Change</dt><dd className={`font-semibold tabular-nums ${changeTone(winner.change)}`}>{formatIndexChange(winner.change)}</dd></div>
                <div><dt className="text-xs text-muted-foreground">Improvement factor</dt><dd className="font-semibold tabular-nums">{formatFactor(winner.factor)}</dd></div>
                {trend?.previousRank !== undefined ? <div><dt className="text-xs text-muted-foreground">{season - 1} ranking</dt><dd className="font-semibold tabular-nums">#{trend.previousRank}</dd></div> : null}
                {trend?.since ? <div><dt className="text-xs text-muted-foreground">Since {trend.since.season}</dt><dd className={`font-semibold tabular-nums ${changeTone(trend.since.change)}`}>{formatIndexChange(trend.since.change)}</dd></div> : null}
              </dl>
            </div>
          </div>
        );
      })}
    </section>
  );
}

export function MipHighlights({ highlights }: { highlights: MipSeasonHighlight[] }) {
  if (highlights.length === 0) return null;
  return (
    <section aria-label="Year-over-year highlights" className="grid gap-3 sm:grid-cols-3">
      {highlights.map((item) => (
        <div key={item.id} data-testid={`mip-highlight-${item.id}`} className="rounded-2xl border border-border bg-card p-4 shadow-card">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{item.label}</h3>
          <p className="mt-1 font-display text-xl font-semibold tabular-nums text-primary">{item.value}</p>
          <p className="mt-1 text-sm leading-snug">{item.names.slice(0, 6).join(", ")}{item.names.length > 6 ? ` and ${item.names.length - 6} more` : ""}</p>
        </div>
      ))}
    </section>
  );
}

export function MipList({ season, rows, photos, trends }: { season: number; rows: Row[]; photos: Map<string, string>; trends: Map<string, MipTrend> }) {
  return (
    <section aria-label="Most improved ranking" className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
      <div className={`grid ${COLUMNS} gap-2 bg-fairway px-4 py-3 text-xs font-semibold uppercase tracking-wider text-fairway-foreground`}>
        <span>#</span><span aria-hidden="true" /><span>Player</span><span className="hidden text-center sm:block">Start</span><span className="hidden text-center sm:block">End</span><span className="hidden text-center sm:block">Change</span><span className="text-right">Factor</span>
      </div>
      <ol className="divide-y divide-border">
        {rows.map((row) => (
          <li key={row.id} data-testid="mip-row" className={`grid ${COLUMNS} items-center gap-2 px-4 py-2.5 ${row.rank <= 3 ? "bg-gold/10" : ""}`}>
            <span className="text-sm font-semibold text-muted-foreground">{row.rank <= 3 ? <span className="flex items-center gap-1 text-primary"><Trophy className="size-3.5" aria-hidden="true" />{row.tied ? "T" : ""}{row.rank}</span> : `${row.tied ? "T" : ""}${row.rank}`}</span>
            <Portrait name={row.player_name} photo={photos.get(mipKey(row.player_name))} />
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold sm:text-base">{row.player_name}</span>
              <span className="mt-0.5 block text-xs tabular-nums text-muted-foreground sm:hidden">{row.start_index.toFixed(1)} → {row.end_index.toFixed(1)} · <span className={changeTone(row.change)}>{formatIndexChange(row.change)}</span></span>
              <TrendLine trend={trends.get(mipKey(row.player_name))} season={season} />
            </span>
            <span className="hidden text-center text-sm tabular-nums sm:block">{row.start_index.toFixed(1)}</span>
            <span className="hidden text-center text-sm tabular-nums sm:block">{row.end_index.toFixed(1)}</span>
            <span className={`hidden text-center text-sm font-semibold tabular-nums sm:block ${changeTone(row.change)}`}>{formatIndexChange(row.change)}</span>
            <span className="text-right font-display text-lg font-semibold tabular-nums text-primary">{formatFactor(row.factor)}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
