import { Link } from "@tanstack/react-router";
import { CalendarDays, ExternalLink, Images, MapPin, Trophy } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/dates";
import type { Tournament } from "@/lib/queries";
import { STATUS_LABEL, tournamentStatus } from "@/lib/tournaments";

export function TournamentCard({
  tournament: t,
  today,
  albumId,
}: {
  tournament: Tournament;
  today: string;
  albumId?: string | undefined;
}) {
  const status = tournamentStatus(t, today);
  const done = status === "completed";
  return (
    <article className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
      <div className="grid sm:grid-cols-[7.5rem_minmax(0,1fr)]">
        <div className="flex items-center gap-3 bg-secondary px-5 py-3 sm:flex-col sm:justify-center sm:gap-0 sm:py-6 sm:text-center">
          <span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            {formatDate(t.event_date, { month: "short" })}
          </span>
          <span className="font-display text-3xl font-semibold text-primary sm:text-4xl">
            {formatDate(t.event_date, { day: "numeric" })}
          </span>
          <span className="text-xs text-muted-foreground">
            {formatDate(t.event_date, { weekday: "short", year: "numeric" })}
          </span>
        </div>
        <div className="min-w-0 p-5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={done ? "secondary" : "default"} className={status === "registration_open" ? "bg-gold text-gold-foreground" : ""}>
              {STATUS_LABEL[status]}
            </Badge>
            {t.format ? <span className="text-xs text-muted-foreground">{t.format}</span> : null}
          </div>
          <h3 className="mt-2 text-xl font-semibold">{t.name}</h3>
          {t.course || t.city ? (
            <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
              <MapPin className="size-4 shrink-0" aria-hidden="true" />
              <span className="min-w-0">{[t.course, t.city].filter(Boolean).join(", ")}</span>
            </p>
          ) : null}
          {!done && t.registration_deadline ? (
            <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
              <CalendarDays className="size-4 shrink-0" aria-hidden="true" />
              Register by {formatDate(t.registration_deadline, { month: "long", day: "numeric" })}
            </p>
          ) : null}
          {t.details ? <p className="mt-3 whitespace-pre-line text-sm text-foreground/80">{t.details}</p> : null}
          {done && t.winners ? (
            <p className="mt-3 flex gap-2 rounded-xl bg-accent px-3 py-2 text-sm text-accent-foreground">
              <Trophy className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <span className="min-w-0 whitespace-pre-line">{t.winners}</span>
            </p>
          ) : null}
          {done && t.recap ? <p className="mt-3 whitespace-pre-line text-sm text-foreground/80">{t.recap}</p> : null}
          <div className="mt-4 flex flex-wrap gap-2">
            {!done && t.bluegolf_url ? (
              <Button asChild className={status === "registration_open" ? "bg-gold text-gold-foreground hover:bg-gold/90" : ""}>
                <a href={t.bluegolf_url} target="_blank" rel="noreferrer">
                  {status === "registration_open" ? "Register on BlueGolf" : status === "today" ? "Live scoring on BlueGolf" : "View on BlueGolf"}
                  <ExternalLink aria-hidden="true" />
                </a>
              </Button>
            ) : null}
            {done && (t.results_url ?? t.bluegolf_url) ? (
              <Button asChild variant="outline">
                <a href={t.results_url ?? t.bluegolf_url ?? ""} target="_blank" rel="noreferrer">
                  Full results on BlueGolf
                  <ExternalLink aria-hidden="true" />
                </a>
              </Button>
            ) : null}
            {albumId ? (
              <Button asChild variant="outline">
                <Link to="/gallery/$albumId" params={{ albumId }}>
                  <Images aria-hidden="true" />
                  Photos
                </Link>
              </Button>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  );
}
