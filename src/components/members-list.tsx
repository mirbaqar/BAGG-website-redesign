import { Link } from "@tanstack/react-router";
import { ArrowDown, ArrowUp, ChevronDown, ChevronsUpDown, Lock, Mail, Phone } from "lucide-react";

import { ResultsTable } from "@/components/standings-list";
import type { Career, MemberSort } from "@/lib/members";
import type { MemberContact, PublicMember } from "@/lib/queries";
import { formatPoints } from "@/lib/standings";

export type MemberRow = PublicMember & { career: Career; contact: MemberContact | undefined };

const COLUMNS = "grid-cols-[2.5rem_minmax(0,1fr)_4rem] sm:grid-cols-[2.5rem_minmax(0,1fr)_4.5rem_4rem_4rem_4.5rem_6rem]";

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-xl border border-border bg-card px-3 py-2">
      <dt className="text-[0.65rem] font-semibold uppercase tracking-wider text-muted-foreground">{label}</dt>
      <dd className="font-display text-xl font-semibold tabular-nums text-primary">{value}</dd>
    </div>
  );
}

export function MembersList({ members, contactAccess, sort, descending, onSort }: { members: MemberRow[]; contactAccess: "visitor" | "checking" | "member" | "not-on-roster"; sort: MemberSort; descending: boolean; onSort: (sort: MemberSort) => void }) {
  const heading = (column: MemberSort, label: string, className: string) => {
    const active = sort === column;
    const Icon = !active ? ChevronsUpDown : descending ? ArrowDown : ArrowUp;
    return (
      <button type="button" onClick={() => onSort(column)} aria-label={`Sort by ${label}${active ? (descending ? ", currently descending" : ", currently ascending") : ""}`} className={`items-center gap-1 rounded-sm uppercase tracking-wider hover:text-gold focus-visible:outline-2 focus-visible:outline-gold ${active ? "text-gold" : ""} ${className}`}>
        {label}
        <Icon className={`size-3 shrink-0 ${active ? "" : "opacity-60"}`} aria-hidden="true" />
      </button>
    );
  };
  return (
    <section aria-label="Members" className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
      <div className={`grid ${COLUMNS} gap-2 bg-fairway px-4 py-3 text-xs font-semibold uppercase tracking-wider text-fairway-foreground`}>
        <span aria-hidden="true" />
        {heading("name", "Member", "inline-flex")}
        {heading("index", "Index", "flex justify-end sm:justify-center")}
        <span className="hidden text-center sm:block">Events</span>
        {heading("wins", "Wins", "hidden justify-center sm:flex")}
        {heading("top10", "Top 10", "hidden justify-center sm:flex")}
        <span className="hidden text-right sm:block">Best rank</span>
      </div>
      <div className="divide-y divide-border">
        {members.map((member) => {
          const { career, contact } = member;
          const name = `${member.first_name} ${member.last_name}`;
          const played = career.seasons.length > 0;
          const index = member.handicap_index === null ? "—" : member.handicap_index.toFixed(1);
          return (
            <details key={member.id} className="group/member" data-testid="member">
              <summary className={`grid cursor-pointer list-none ${COLUMNS} items-center gap-2 px-4 py-3 transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-primary [&::-webkit-details-marker]:hidden`}>
                {member.photo ? (
                  <img src={member.photo} alt="" width={36} height={36} loading="lazy" decoding="async" className="size-9 rounded-full bg-secondary object-cover ring-1 ring-border" data-testid="member-photo" />
                ) : (
                  <span aria-hidden="true" className="grid size-9 place-items-center rounded-full bg-secondary text-xs font-semibold text-primary">{member.first_name.charAt(0)}{member.last_name.charAt(0)}</span>
                )}
                <span className="min-w-0">
                  <span className="flex items-center gap-2"><span className="truncate text-sm font-semibold sm:text-base">{name}</span><ChevronDown className="size-3.5 shrink-0 text-muted-foreground group-open/member:rotate-180" aria-hidden="true" /></span>
                  <span className="mt-0.5 block text-xs text-muted-foreground sm:hidden">{played ? `${career.events} events · ${career.wins} wins · ${career.topTens} top 10` : "No tournament results yet"}</span>
                </span>
                <span className="text-right font-display text-lg font-semibold tabular-nums text-primary sm:text-center">{index}</span>
                <span className="hidden text-center text-sm tabular-nums sm:block">{played ? career.events : "—"}</span>
                <span className="hidden text-center text-sm tabular-nums sm:block">{played ? career.wins : "—"}</span>
                <span className="hidden text-center text-sm tabular-nums sm:block">{played ? career.topTens : "—"}</span>
                <span className="hidden text-right text-sm tabular-nums sm:block">{career.best ? <>#{career.best.rank} <span className="text-xs text-muted-foreground">in {career.best.season}</span></> : "—"}</span>
              </summary>
              <div className="space-y-5 border-t border-border bg-secondary/40 px-4 py-4 sm:px-6">
                <div className={member.photo ? "grid grid-cols-[auto_minmax(0,1fr)] items-start gap-4" : undefined}>
                  {member.photo ? <img src={member.photo} alt={`Photo of ${name}`} width={96} height={96} loading="lazy" decoding="async" className="size-20 rounded-2xl bg-secondary object-cover shadow-card ring-1 ring-border sm:size-24" /> : null}
                  <div className="min-w-0">
                  <h3 className="text-sm font-semibold">Contact</h3>
                  {contact ? (
                    <ul className="mt-2 flex flex-wrap gap-x-6 gap-y-2 text-sm">
                      {contact.email ? <li className="min-w-0"><a className="inline-flex items-center gap-1.5 break-all font-medium text-primary underline underline-offset-4" href={`mailto:${contact.email}`}><Mail className="size-3.5" aria-hidden="true" />{contact.email}</a></li> : null}
                      {contact.mobile ? <li><a className="inline-flex items-center gap-1.5 font-medium text-primary underline underline-offset-4" href={`tel:${contact.mobile.replace(/[^\d+]/g, "")}`}><Phone className="size-3.5" aria-hidden="true" />{contact.mobile}</a></li> : null}
                      {contact.handicap_id ? <li className="text-muted-foreground">Handicap ID <span className="font-medium tabular-nums text-foreground">{contact.handicap_id}</span></li> : null}
                    </ul>
                  ) : (
                    <p className="mt-2 flex items-start gap-2 text-sm text-muted-foreground">
                      <Lock className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                      {contactAccess === "visitor" ? <span>Email, phone and Handicap ID are shown to signed-in members. <Link to="/auth" className="font-medium text-primary underline underline-offset-4">Member sign in</Link></span> : contactAccess === "checking" ? <span>Checking your membership…</span> : contactAccess === "not-on-roster" ? <span>Your sign-in email isn’t on the club roster, so contact details stay hidden.</span> : <span>No contact details on file.</span>}
                    </p>
                  )}
                  {member.handicap_index !== null && member.index_updated ? <p className="mt-2 text-xs text-muted-foreground">Index {index} as of {member.index_updated}</p> : null}
                  </div>
                </div>
                <div>
                  <h3 className="text-sm font-semibold">Tournament history</h3>
                  {played ? (
                    <>
                      <dl className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-5">
                        <Stat label="Seasons" value={career.seasons.length} />
                        <Stat label="Events" value={career.events} />
                        <Stat label="Wins" value={career.wins} />
                        <Stat label="Top 10" value={career.topTens} />
                        <Stat label="Total points" value={formatPoints(career.points)} />
                      </dl>
                      <div className="mt-3 divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
                        {career.seasons.map((season) => (
                          <details key={season.season} className="group/season" data-testid={`season-${season.season}`}>
                            <summary className="grid cursor-pointer list-none grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-3 py-2.5 text-sm hover:bg-secondary focus-visible:outline-2 focus-visible:outline-primary [&::-webkit-details-marker]:hidden">
                              <span className="min-w-0">
                                <span className="flex items-center gap-2 font-semibold">{season.season} season<ChevronDown className="size-3.5 shrink-0 text-muted-foreground group-open/season:rotate-180" aria-hidden="true" /></span>
                                <span className="block text-xs text-muted-foreground">Ranked {season.tied ? "T" : "#"}{season.rank} · {season.events} events{season.detailsAvailable ? ` · ${season.wins} wins · ${season.topTens} top 10` : ""}</span>
                              </span>
                              <span className="text-right font-display text-lg font-semibold tabular-nums text-primary">{formatPoints(season.points)} <span className="text-xs font-normal text-muted-foreground">pts</span></span>
                            </summary>
                            <div className="border-t border-border px-3 py-3">
                              {season.detailsAvailable && season.results.length > 0 ? <ResultsTable name={`${name}, ${season.season}`} results={season.results} /> : <p className="text-sm text-muted-foreground">Tournament details have not been copied yet.</p>}
                              <Link to="/standings" search={{ season: season.season }} className="mt-3 inline-block text-xs font-medium text-primary underline underline-offset-4">See the {season.season} standings</Link>
                            </div>
                          </details>
                        ))}
                      </div>
                    </>
                  ) : (
                    <p className="mt-2 text-sm text-muted-foreground">No Player of the Year results are recorded for {member.first_name} yet.</p>
                  )}
                </div>
              </div>
            </details>
          );
        })}
      </div>
    </section>
  );
}
