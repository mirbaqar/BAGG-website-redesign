import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Award, Search, Trophy, X } from "lucide-react";
import { useState } from "react";

import { CourseLogo } from "@/components/course-logo";
import { RouteError, RouteNotFound } from "@/components/route-states";
import { PageIntro } from "@/components/site-chrome";
import { Input } from "@/components/ui/input";
import { courseLogo } from "@/lib/courses";
import { todayPacific } from "@/lib/dates";
import { groupSeasons, missingSeasons, searchResults, type PastResult } from "@/lib/history";
import { pastResultsQuery, tournamentsQuery } from "@/lib/queries";

export const Route = createFileRoute("/past-tournaments")({
  validateSearch: (search: Record<string, unknown>): { q?: string } => {
    const q = search["q"];
    return typeof q === "string" && q.trim() ? { q } : {};
  },
  loader: ({ context: { queryClient } }) =>
    Promise.all([queryClient.ensureQueryData(pastResultsQuery), queryClient.ensureQueryData(tournamentsQuery)]),
  head: () => ({
    meta: [
      { title: "Past Tournaments & Winners | BAGG" },
      { name: "description", content: "BAGG tournament winners, courses and season awards from earlier seasons, going back to 2006." },
      { property: "og:title", content: "Past Tournaments & Winners | BAGG" },
      { property: "og:description", content: "Winners, courses and season awards from earlier BAGG seasons, back to 2006." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PastTournamentsPage,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function PastTournamentsPage() {
  const { data: results } = useSuspenseQuery(pastResultsQuery);
  const { data: tournaments } = useSuspenseQuery(tournamentsQuery);
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [text, setText] = useState(search.q ?? "");

  const allSeasons = groupSeasons(results);
  const shown = groupSeasons(searchResults(results, text));
  const years = allSeasons.map((s) => s.season);
  const oldest = years.at(-1);
  const newest = years[0];
  // Seasons kept on the Tournaments page are not "missing" here.
  const calendarYears = [...new Set(tournaments.map((t) => Number(t.event_date.slice(0, 4))))];
  const firstCalendarYear = calendarYears.length ? Math.min(...calendarYears) : Number(todayPacific().slice(0, 4));
  const gaps = missingSeasons(years, firstCalendarYear - 1);
  const found = shown.reduce((count, s) => count + s.awards.length + s.events.length, 0);

  function onText(value: string) {
    setText(value);
    void navigate({ to: ".", search: value.trim() ? { q: value } : {}, replace: true, resetScroll: false });
  }

  return (
    <div>
      <PageIntro eyebrow="Club history" title="Past Tournaments & Winners">
        {oldest && newest
          ? `Winners, courses and season awards from ${oldest} to ${newest}, brought over from the original BAGG website.`
          : "Winners, courses and season awards from earlier BAGG seasons."}
      </PageIntro>
      <div className="mx-auto max-w-4xl px-4 py-10">
        <Link to="/tournaments" className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline">
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to Tournaments
        </Link>

        <div className="relative mt-5">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            type="search"
            value={text}
            onChange={(event) => onText(event.target.value)}
            placeholder="Search a player, tournament, course or year"
            aria-label="Search past tournaments and winners"
            className="h-12 rounded-full bg-card pl-10 pr-10 text-base"
          />
          {text ? (
            <button type="button" onClick={() => onText("")} className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full text-muted-foreground hover:bg-muted" aria-label="Clear search">
              <X className="size-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        {text.trim() ? (
          <p className="mt-3 text-sm text-muted-foreground" role="status">
            {found === 0 ? "No results match that search." : `${found} ${found === 1 ? "result" : "results"} in ${shown.length} ${shown.length === 1 ? "season" : "seasons"}`}
          </p>
        ) : (
          <nav aria-label="Jump to a season" className="mt-4 flex flex-wrap gap-2">
            {years.map((year) => (
              <a key={year} href={`#season-${year}`} className="rounded-full border border-border bg-card px-3.5 py-1.5 text-sm font-medium text-foreground hover:bg-muted">
                {year}
              </a>
            ))}
          </nav>
        )}

        {!text.trim() ? (
          <p className="mt-5 rounded-xl border border-border bg-secondary px-4 py-3 text-sm text-foreground/85">
            Seasons from {firstCalendarYear} onward are on the{" "}
            <Link to="/tournaments" className="font-medium text-primary underline-offset-2 hover:underline">Tournaments page</Link>.
            {gaps.length ? ` No results were published for ${gaps.join(", ")}.` : ""} Dates and courses are shown where the original site recorded them.
          </p>
        ) : null}

        <div className="mt-8 space-y-10">
          {shown.map((season) => (
            <section key={season.season} id={`season-${season.season}`} aria-labelledby={`season-${season.season}-title`} className="scroll-mt-24">
              <h2 id={`season-${season.season}-title`} className="flex items-baseline gap-3 border-b border-border pb-2 text-3xl font-semibold">
                {season.season}
                <span className="text-sm font-normal text-muted-foreground">
                  {season.events.length} {season.events.length === 1 ? "tournament" : "tournaments"}
                </span>
              </h2>
              {season.awards.length ? (
                <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                  {season.awards.map((award) => (
                    <li key={award.id} className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-xl border border-gold bg-gold/10 px-4 py-3">
                      <Award className="size-6 shrink-0 text-gold-foreground" aria-hidden="true" />
                      <span className="min-w-0">
                        <span className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">{award.name}</span>
                        <span className="block font-display text-lg font-semibold">{award.winner}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              ) : null}
              {season.events.length ? (
                <ul className="mt-4 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card shadow-card">
                  {season.events.map((event) => <ResultRow key={event.id} event={event} />)}
                </ul>
              ) : null}
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}

function ResultRow({ event }: { event: PastResult }) {
  const meta = [event.date_label, event.course, event.format].filter(Boolean);
  const cancelled = /cancel/i.test(event.note);
  return (
    <li className={`grid gap-x-4 gap-y-2 px-4 py-3.5 sm:grid-cols-[minmax(0,1fr)_minmax(0,15rem)] sm:items-center ${event.major ? "border-l-4 border-l-gold bg-gold/5" : ""}`}>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
        <div className="min-w-0">
          <h3 className="flex flex-wrap items-center gap-2 font-display text-lg font-semibold leading-snug">
            {event.name}
            {event.major ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-gold px-2 py-0.5 font-sans text-xs font-semibold text-gold-foreground">
                <Trophy className="size-3" aria-hidden="true" /> Major
              </span>
            ) : null}
          </h3>
          {meta.length ? <p className="mt-0.5 text-sm text-muted-foreground">{meta.map((value, index) => <span key={index}>{index > 0 ? " · " : null}<span className={value === event.date_label || value === event.course ? "font-bold text-foreground" : ""}>{value}</span></span>)}</p> : null}
          {event.note ? <p className="mt-0.5 text-xs text-muted-foreground">{event.note}</p> : null}
        </div>
        {event.course && courseLogo(event.course) ? <CourseLogo course={event.course} className="h-10 w-14 p-1" /> : null}
      </div>
      <p className="min-w-0 sm:text-right">
        <span className="block text-[0.6875rem] font-semibold uppercase tracking-wider text-muted-foreground">Winner</span>
        {event.winner ? (
          <span className="block text-base font-semibold text-foreground">{event.winner}</span>
        ) : (
          <span className="block text-sm italic text-muted-foreground">{cancelled ? "Cancelled" : "Not recorded"}</span>
        )}
      </p>
    </li>
  );
}
