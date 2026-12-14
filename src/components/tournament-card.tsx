import { Link } from "@tanstack/react-router";
import { CalendarDays, ExternalLink, Globe2, Images, MapPin, PartyPopper, Trophy } from "lucide-react";

import { CourseLogo } from "@/components/course-logo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { WinnersList } from "@/components/winners-list";
import { formatDate } from "@/lib/dates";
import type { Tournament } from "@/lib/queries";
import { KIND_LABEL, STATUS_LABEL, tournamentDays, tournamentEndDate, tournamentStatus } from "@/lib/tournaments";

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
  const days = tournamentDays(t);
  const endDate = days[1]?.date ?? tournamentEndDate(t);
  const dayCount = endDate ? Number(endDate.slice(8)) - Number(t.event_date.slice(8)) + 1 : 1;
  const joiner = dayCount > 2 ? " – " : " & ";
  const kindLabel = KIND_LABEL[t.kind];
  const outside = t.kind === "outside_event";
  const clubEvent = t.kind === "club_event";
  const major = !outside && /\bmajor\b/i.test(`${t.name} ${t.format ?? ""}`);
  const cardTone = outside
    ? "border-dashed border-outside-event/50 bg-outside-event/5"
    : major
      ? "border-gold bg-gold/10 border-l-4"
      : clubEvent
        ? "border-club-event/50 border-l-4 bg-club-event/10"
        : "border-border bg-card";
  const eventBadge = major ? (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-gold px-2.5 py-0.5 text-xs font-semibold text-gold-foreground">
      <Trophy className="size-3.5" aria-hidden="true" /> Major
    </span>
  ) : kindLabel ? (
    <span className={outside
      ? "inline-flex items-center gap-1.5 rounded-full bg-outside-event/15 px-2.5 py-0.5 text-xs font-semibold text-outside-event"
      : clubEvent
        ? "inline-flex items-center gap-1.5 rounded-full bg-club-event/15 px-2.5 py-0.5 text-xs font-semibold text-club-event"
        : "rounded-full bg-secondary px-2.5 py-0.5 text-xs font-semibold text-secondary-foreground"}>
      {outside ? <Globe2 className="size-3.5" aria-hidden="true" /> : clubEvent ? <PartyPopper className="size-3.5" aria-hidden="true" /> : null}{kindLabel}
    </span>
  ) : null;
  if (done) {
    const resultsUrl = t.results_url ?? t.bluegolf_url;
    return (
      <article className={`rounded-xl border px-4 py-3.5 shadow-card ${cardTone}`}>
        <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-3">
          {t.course ? <CourseLogo course={t.course} className="h-11 w-16 p-1" /> : <span />}
          <div className="min-w-0">
            <p className="text-base font-bold text-foreground">{formatDate(t.event_date, { weekday: "long" })}{endDate ? `${joiner}${formatDate(endDate, { weekday: "long" })}` : ""}</p>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <span className="text-base font-bold normal-case tracking-normal text-primary">{formatDate(t.event_date, { month: "long", day: "numeric" })}{endDate ? `–${formatDate(endDate, { day: "numeric" })}` : ""}</span>
              {t.course ? <span className="font-bold normal-case tracking-normal text-foreground"> · {t.course}</span> : null}
            </p>
            <h3 className="mt-0.5 font-display text-lg font-semibold leading-snug">{t.name}</h3>
            {eventBadge ? <div className="mt-1.5">{eventBadge}</div> : null}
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
    <article className={`overflow-hidden rounded-2xl border shadow-card ${cardTone}`}>
      <div className="grid sm:grid-cols-[7.5rem_minmax(0,1fr)]">
        <div className={`flex flex-wrap items-center gap-x-3 gap-y-1 px-5 py-3 sm:flex-col sm:justify-center sm:gap-0 sm:py-6 sm:text-center ${outside ? "bg-outside-event/10" : major ? "bg-gold/25" : clubEvent ? "bg-club-event/15" : "bg-secondary"}`}>
          <span className="w-full text-lg font-bold leading-tight text-foreground sm:mb-2 sm:text-base">
            {endDate ? `${formatDate(t.event_date, { weekday: "short" })}${joiner}${formatDate(endDate, { weekday: "short" })}` : formatDate(t.event_date, { weekday: "long" })}
          </span>
          <span className="text-xl font-bold uppercase tracking-wide text-primary sm:text-2xl">
            {formatDate(t.event_date, { month: "short" })}
          </span>
          <span className={`whitespace-nowrap font-display font-bold text-primary ${endDate ? "text-2xl sm:text-3xl" : "text-3xl sm:text-4xl"}`}>
            {endDate ? `${formatDate(t.event_date, { day: "numeric" })}–${formatDate(endDate, { day: "numeric" })}` : formatDate(t.event_date, { day: "numeric" })}
          </span>
        </div>
        <div className="min-w-0 p-5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={done ? "secondary" : "default"} className={status === "registration_open" ? "bg-gold text-gold-foreground" : ""}>
              {STATUS_LABEL[status]}
            </Badge>
            {eventBadge}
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
                  <span className="min-w-0 font-bold text-foreground">{[t.course, t.city].filter(Boolean).join(", ")}</span>
                </p>
              ) : null}
            </div>
            {t.course ? <CourseLogo course={t.course} /> : null}
          </div>
          {!done && t.registration_deadline ? (
            <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
              <CalendarDays className="size-4 shrink-0" aria-hidden="true" />
              Register by <span className="font-bold text-foreground">{formatDate(t.registration_deadline, { month: "long", day: "numeric" })}</span>
            </p>
          ) : null}
          {days.length ? (
            <div role="group" aria-label={`${t.name} tournament days`} className="mt-4 divide-y divide-gold/30 overflow-hidden rounded-xl border border-gold/40 bg-card/70">
              {days.map((day) => (
                <div key={day.date} className="grid gap-1 px-4 py-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] sm:gap-4">
                  <div>
                    <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Day {day.day}</p>
                    <p className="text-xl font-bold text-foreground">{formatDate(day.date, { weekday: "long" })}</p>
                    <p className="text-lg font-bold text-primary">{formatDate(day.date, { month: "long", day: "numeric" })}</p>
                  </div>
                  <div>
                    <p className="text-sm font-bold text-foreground">{day.course}</p>
                    <p className="text-sm text-muted-foreground">First tee {day.teeTime}{day.tentativeTeeTime ? " (tentative)" : ""}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : t.details ? <p className="mt-3 whitespace-pre-line text-sm text-foreground/80">{t.details}</p> : null}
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
