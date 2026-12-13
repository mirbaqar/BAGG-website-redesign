import { Link } from "@tanstack/react-router";
import { CalendarDays, ExternalLink, Images, MapPin } from "lucide-react";

import { CourseLogo } from "@/components/course-logo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { WinnersList } from "@/components/winners-list";
import { formatDate } from "@/lib/dates";
import type { Tournament } from "@/lib/queries";
import { KIND_LABEL, STATUS_LABEL, tournamentStatus } from "@/lib/tournaments";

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
  const kindLabel = KIND_LABEL[t.kind];
  if (done) {
    const resultsUrl = t.results_url ?? t.bluegolf_url;
    return (
      <article className="rounded-xl border border-border bg-card px-4 py-3.5 shadow-card">
        <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-3">
          {t.course ? <CourseLogo course={t.course} className="h-11 w-16 p-1" /> : <span />}
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <span className="text-primary">{formatDate(t.event_date, { month: "short", day: "numeric" })}</span>
              {t.course ? <span className="font-medium normal-case tracking-normal"> · {t.course}</span> : null}
            </p>
            <h3 className="mt-0.5 font-display text-lg font-semibold leading-snug">{t.name}</h3>
            {t.format || kindLabel ? (
              <p className="mt-0.5 text-xs text-muted-foreground">{[kindLabel, t.format].filter(Boolean).join(" · ")}</p>
            ) : null}
          </div>
          <div className="flex shrink-0 items-center gap-3 pt-0.5 text-sm font-medium">
            {albumId ? (
              <Link to="/gallery/$albumId" params={{ albumId }} className="inline-flex items-center gap-1 text-primary hover:underline">
                <Images className="size-4" aria-hidden="true" />
                Photos
              </Link>
            ) : null}
            {resultsUrl ? (
              <a href={resultsUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-primary hover:underline">
                Results
                <ExternalLink className="size-3.5" aria-hidden="true" />
                <span className="sr-only">for {t.name} on BlueGolf</span>
              </a>
            ) : null}
          </div>
        </div>
        {t.winners ? <WinnersList winners={t.winners} /> : null}
        {t.recap ? <p className="mt-3 whitespace-pre-line text-sm text-foreground/80">{t.recap}</p> : null}
      </article>
    );
  }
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
            {kindLabel ? (
              <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-semibold text-secondary-foreground">{kindLabel}</span>
            ) : null}
            {t.tentative ? (
              <span className="rounded-full border border-gold/60 bg-gold/10 px-2.5 py-0.5 text-xs font-medium text-foreground/80">Tentative</span>
            ) : null}
            {t.format ? (
              <span className="rounded-full border border-border px-2.5 py-0.5 text-xs font-medium text-foreground/80">{t.format}</span>
            ) : null}
          </div>
          <div className="mt-2 grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
            <div className="min-w-0">
              <h3 className="text-xl font-semibold">{t.name}</h3>
              {t.course || t.city ? (
                <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                  <MapPin className="size-4 shrink-0" aria-hidden="true" />
                  <span className="min-w-0">{[t.course, t.city].filter(Boolean).join(", ")}</span>
                </p>
              ) : null}
            </div>
            {t.course ? <CourseLogo course={t.course} /> : null}
          </div>
          {!done && t.registration_deadline ? (
            <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
              <CalendarDays className="size-4 shrink-0" aria-hidden="true" />
              Register by {formatDate(t.registration_deadline, { month: "long", day: "numeric" })}
            </p>
          ) : null}
          {t.details ? <p className="mt-3 whitespace-pre-line text-sm text-foreground/80">{t.details}</p> : null}
          <div className="mt-4 flex flex-wrap gap-2">
            {!done && t.bluegolf_url ? (
              <Button asChild className={status === "registration_open" ? "bg-gold text-gold-foreground hover:bg-gold/90" : ""}>
                <a href={t.bluegolf_url} target="_blank" rel="noreferrer">
                  {status === "registration_open" ? "Register on BlueGolf" : status === "today" ? "Live scoring on BlueGolf" : "View on BlueGolf"}
                  <ExternalLink aria-hidden="true" />
                </a>
              </Button>
            ) : null}
            {!t.bluegolf_url && t.kind === "tournament" ? (
              <p className="rounded-md border border-dashed border-border px-3 py-2 text-sm text-muted-foreground">
                Registration not open yet. The BlueGolf link will appear here.
              </p>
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
