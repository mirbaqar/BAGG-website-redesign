import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Search, X } from "lucide-react";
import { useMemo, useState } from "react";

import { MembersList, type MemberRow } from "@/components/members-list";
import { RouteError, RouteNotFound } from "@/components/route-states";
import { PageIntro } from "@/components/site-chrome";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/use-auth";
import { defaultDescending, matchesMember, MEMBER_SORTS, memberCareer, sortMembers, type MemberSort } from "@/lib/members";
import { memberContactsQuery, membersQuery, standingsQuery } from "@/lib/queries";

export const Route = createFileRoute("/members")({
  validateSearch: (search: Record<string, unknown>): { q?: string; sort?: string; dir?: string } => {
    const q = search["q"];
    const sort = search["sort"];
    const dir = search["dir"];
    return { ...(typeof q === "string" && q ? { q } : {}), ...(typeof sort === "string" && sort ? { sort } : {}), ...(dir === "asc" || dir === "desc" ? { dir } : {}) };
  },
  loader: ({ context: { queryClient } }) => Promise.all([queryClient.ensureQueryData(membersQuery), queryClient.ensureQueryData(standingsQuery)]),
  head: () => ({
    meta: [
      { title: "Members | BAGG" },
      { name: "description", content: "Search the Bay Area Golf Group roster and see each member's handicap index, tournament history, wins and top-ten finishes." },
      { property: "og:title", content: "Members | BAGG" },
      { property: "og:description", content: "The BAGG roster with each member's index, tournament history and results." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: MembersPage,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function MembersPage() {
  const { data: members } = useSuspenseQuery(membersQuery);
  const { data: standings } = useSuspenseQuery(standingsQuery);
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const auth = useAuth();
  const userId = auth.session?.user.id;
  const contacts = useQuery({ ...memberContactsQuery(userId ?? ""), enabled: Boolean(userId) });
  const [text, setText] = useState(search.q ?? "");
  const sort: MemberSort = MEMBER_SORTS.find((option) => option.value === search.sort)?.value ?? "name";
  const descending = search.dir ? search.dir === "desc" : defaultDescending(sort);

  const rows = useMemo(() => {
    const byId = new Map((contacts.data ?? []).map((contact) => [contact.id, contact]));
    return members.map((member): MemberRow => ({ ...member, career: memberCareer(member.player_key, standings), contact: byId.get(member.id) }));
  }, [members, standings, contacts.data]);
  const shown = sortMembers(rows.filter((member) => matchesMember({ ...member, ...member.contact }, text)), sort, descending);
  const contactAccess = !auth.ready || (userId && contacts.isPending) ? "checking" : !userId ? "visitor" : (contacts.data?.length ?? 0) > 0 ? "member" : "not-on-roster";

  function update(value: string, nextSort: MemberSort, nextDescending: boolean) {
    void navigate({
      to: ".",
      search: { ...(value.trim() ? { q: value } : {}), ...(nextSort === "name" ? {} : { sort: nextSort }), ...(nextDescending === defaultDescending(nextSort) ? {} : { dir: nextDescending ? "desc" : "asc" }) },
      replace: true,
      resetScroll: false,
    });
  }
  function onText(value: string) {
    setText(value);
    update(value, sort, descending);
  }
  /** Choosing the current column again reverses it; a new column starts in its usual direction. */
  function onSort(next: MemberSort) {
    update(text, next, next === sort ? !descending : defaultDescending(next));
  }

  return (
    <div>
      <PageIntro eyebrow="Club roster" title="Members">
        Find a member, then open their name to see their index, tournament history and results.
      </PageIntro>
      <div className="mx-auto max-w-5xl space-y-4 px-4 py-10">
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input
              type="search"
              aria-label="Search members"
              placeholder={contactAccess === "member" ? "Search by name, email, phone or Handicap ID" : "Search by name"}
              value={text}
              onChange={(event) => onText(event.target.value)}
              className="h-11 pl-9 pr-10 [&::-webkit-search-cancel-button]:hidden"
            />
            {text ? (
              <button type="button" aria-label="Clear search" onClick={() => onText("")} className="absolute right-2 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground">
                <X className="size-4" aria-hidden="true" />
              </button>
            ) : null}
          </div>
          <label className="flex items-center gap-2 text-sm text-muted-foreground">
            <span className="shrink-0">Sort by</span>
            <select
              value={sort}
              onChange={(event) => {
                const next = MEMBER_SORTS.find((option) => option.value === event.target.value)?.value ?? "name";
                update(text, next, defaultDescending(next));
              }}
              className="h-11 min-w-0 flex-1 rounded-md border border-input bg-card px-3 text-sm font-medium text-foreground"
            >
              {MEMBER_SORTS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>
          </label>
        </div>
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {shown.length === members.length ? `${members.length} members` : `${shown.length} of ${members.length} members`}
        </p>
        {shown.length > 0 ? (
          <MembersList members={shown} contactAccess={contactAccess} sort={sort} descending={descending} onSort={onSort} />
        ) : (
          <p className="rounded-2xl border border-dashed border-border bg-card p-6 text-muted-foreground">
            {members.length === 0 ? "The member list will appear here soon." : `No member matches “${text}”. Try a shorter name.`}
          </p>
        )}
        <p className="text-xs leading-relaxed text-muted-foreground">
          Index is taken from the club roster. Events, wins, top tens and points come from the Player of the Year standings copied from BlueGolf for 2024 onward; wins include tied firsts. Email, phone and Handicap ID are shown only to signed-in members.
        </p>
      </div>
    </div>
  );
}
