import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { Loader2, Trash2 } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { ALBUM_CATEGORIES, categoryLabel } from "@/components/album-card";
import { AlbumMediaButton } from "@/components/admin/album-media";
import { ResourceForm, toFormValues, toRowValues, type Field, type FormValues } from "@/components/admin/resource-form";
import { db, ResourceManager, type Row } from "@/components/admin/resource-manager";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { formatDate } from "@/lib/dates";
import { GUIDE_DOCUMENTS } from "@/lib/guidelines";
import { membershipQuestions } from "@/lib/membership";

const TABS = [
  { id: "tournaments", label: "Tournaments" },
  { id: "history", label: "Past winners" },
  { id: "news", label: "Announcements" },
  { id: "guidelines", label: "Guidelines" },
  { id: "photos", label: "Memories" },
  { id: "honors", label: "Season honors" },
  { id: "standings", label: "POY standings" },
  { id: "mip", label: "Most improved" },
  { id: "members", label: "Members" },
  { id: "requests", label: "Membership requests" },
  { id: "settings", label: "BlueGolf & links" },
  { id: "organizers", label: "Organizers" },
] as const;
type TabId = (typeof TABS)[number]["id"];

export const Route = createFileRoute("/admin")({
  ssr: false,
  validateSearch: (search: Record<string, unknown>): { tab?: string } => {
    const tab = search["tab"];
    return typeof tab === "string" && tab ? { tab } : {};
  },
  beforeLoad: async () => {
    const { data } = await supabase.auth.getSession();
    if (!data.session) throw redirect({ to: "/auth" });
  },
  head: () => ({
    meta: [
      { title: "Manage site | BAGG" },
      { name: "description", content: "Update BAGG tournaments, announcements, guidelines, photos and BlueGolf links." },
      { property: "og:title", content: "Manage site | BAGG" },
      { property: "og:description", content: "Update BAGG tournaments, announcements, guidelines, photos and BlueGolf links." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminPage,
});

const str = (v: unknown) => (typeof v === "string" ? v : "");

const TOURNAMENT_FIELDS: Field[] = [
  { name: "name", label: "Tournament name", type: "text", required: true },
  { name: "event_date", label: "Date", type: "date", required: true },
  { name: "kind", label: "Type of entry", type: "select", required: true, options: [{ value: "tournament", label: "BAGG tournament" }, { value: "club_event", label: "Club event (awards night, party)" }, { value: "outside_event", label: "Non-BAGG event (shown for planning)" }], help: "Only BAGG tournaments are featured as the next tournament on the home page." },
  { name: "tentative", label: "Tentative (date or venue not final)", type: "checkbox" },
  { name: "course", label: "Course", type: "text", help: "A course logo shows automatically for courses we have one for." },
  { name: "city", label: "City", type: "text" },
  { name: "format", label: "Format", type: "text", placeholder: "Stroke play, Stableford, two-man scramble…" },
  { name: "fee", label: "Estimated fee", type: "text", placeholder: "175, or 105 / 130 for a two-day event", help: "Shows as “Est. $175” on the card, one value per day for a two-day event. Leave blank, or write TBD, to show no fee." },
  { name: "registration_deadline", label: "Register by", type: "date", help: "Registration shows as closed after this day." },
  { name: "bluegolf_url", label: "BlueGolf tournament link", type: "url", help: "Paste the link when registration opens on BlueGolf: the Register button then appears on the home page and the schedule. Also used for Live scoring and Results." },
  { name: "details", label: "Details for players", type: "textarea" },
  { name: "winners", label: "Winners (after the event)", type: "textarea", help: "One line per flight: Flight | Winner | Score. Example: Tiger | Ayaz Khan | -6 (65)" },
  { name: "recap", label: "Recap (after the event)", type: "textarea" },
  { name: "results_url", label: "BlueGolf results link", type: "url", help: "Only needed if it differs from the tournament link." },
  { name: "cover_image", label: "Photo", type: "image" },
];

const POST_FIELDS: Field[] = [
  { name: "title", label: "Headline", type: "text", required: true },
  { name: "body", label: "Message", type: "textarea" },
  { name: "published_on", label: "Date", type: "date", required: true },
  { name: "pinned", label: "Pin to the top", type: "checkbox" },
];

const GUIDELINE_FIELDS: Field[] = [
  { name: "document", label: "Document", type: "select", required: true, options: GUIDE_DOCUMENTS.map((doc) => ({ value: doc.id, label: doc.label })) },
  { name: "reference", label: "Article / section", type: "text", placeholder: "Article IV · Section 8" },
  { name: "topic", label: "Topic", type: "text", required: true, help: "Sections with the same topic are grouped together, for example Local rules or Membership & dues." },
  { name: "title", label: "Section title", type: "text", required: true },
  { name: "body", label: "Text", type: "textarea", help: "Leave an empty line between paragraphs. Start a line with “- ” for a bullet, “1. ” for a numbered point, “## ” for a small heading, and write table rows as Column | Column." },
  { name: "keywords", label: "Extra search words", type: "text", help: "Everyday words members might type that are not in the text, for example: ob white stakes." },
  { name: "quick_answer", label: "Quick answer", type: "text", help: "Optional one-line summary shown under Quick answers at the top of the page." },
  { name: "sort_order", label: "Order within the document", type: "number" },
];

const HONOR_FIELDS: Field[] = [
  { name: "season", label: "Season (year)", type: "number", required: true },
  { name: "award", label: "Award", type: "text", required: true, placeholder: "Player of the Year" },
  { name: "winner_name", label: "Winner", type: "text", required: true },
  { name: "photo", label: "Photo", type: "image" },
  { name: "sort_order", label: "Order within the season", type: "number" },
];

const PAST_RESULT_FIELDS: Field[] = [
  { name: "season", label: "Season (year)", type: "number", required: true },
  { name: "category", label: "Type of entry", type: "select", required: true, options: [{ value: "tournament", label: "Tournament" }, { value: "award", label: "Season award (Player of the Year, Most Improved…)" }] },
  { name: "name", label: "Tournament or award", type: "text", required: true },
  { name: "winner", label: "Winner", type: "text", help: "Leave empty when the winner was not recorded." },
  { name: "major", label: "Major", type: "checkbox" },
  { name: "date_label", label: "Date", type: "text", placeholder: "Mar 17" },
  { name: "course", label: "Course", type: "text" },
  { name: "format", label: "Format", type: "text" },
  { name: "note", label: "Note", type: "text", placeholder: "Cancelled, qualifier, fee…" },
  { name: "sort_order", label: "Order within the season", type: "number" },
];

const SETTINGS_FIELDS: Field[] = [
  { name: "announcement", label: "Banner announcement", type: "text", help: "Shown at the very top of the home page. Leave empty for no banner." },
  { name: "bluegolf_standings_url", label: "BlueGolf Player of the Year link", type: "url" },
  { name: "bluegolf_schedule_url", label: "BlueGolf schedule / club page link", type: "url", help: "Optional. Leave empty to use the club's BlueGolf schedule for the current year automatically." },
  { name: "embed_bluegolf", label: "Show BlueGolf inside our pages", type: "checkbox", help: "Turn off to show only the “Open in BlueGolf” buttons." },
  { name: "join_url", label: "Join BAGG link", type: "url" },
  { name: "contact_email", label: "Private contact email", type: "text", help: "Only organizers can read this address. It is never shown on the public website." },
  { name: "public_contact_email", label: "Public contact email", type: "text", help: "Optional. This address is visible to everyone through the Contact us button." },
];

const STANDINGS_FIELDS: Field[] = [
  { name: "season", label: "Season (year)", type: "number", required: true },
  { name: "player_key", label: "BlueGolf player ID", type: "text", required: true },
  { name: "player_name", label: "Player name", type: "text", required: true },
  { name: "rank", label: "Official rank", type: "number", required: true },
  { name: "events_played", label: "Events played", type: "number", required: true },
  { name: "points", label: "Official total points", type: "number", step: "0.01", required: true },
  { name: "results", label: "Tournament outcomes", type: "textarea", help: "One line per event: Date | Tournament | Place | Points | Score. Example: Feb 15 | Desi Masters 2026 | T1 | 175 | 72. Wins and top tens are calculated from these places." },
  { name: "details_available", label: "Tournament details verified", type: "checkbox" },
  { name: "refreshed_on", label: "Last checked on BlueGolf", type: "date", required: true },
];

const MIP_FIELDS: Field[] = [
  { name: "season", label: "Season", type: "number", required: true },
  { name: "player_name", label: "Player", type: "text", required: true, help: "Add only golfers who were BAGG members that season, spelled the same every year (and as on the Members page) so their photo and year-over-year notes show." },
  { name: "start_index", label: "Starting Handicap Index", type: "number", step: "0.1", required: true },
  { name: "end_index", label: "Ending Handicap Index", type: "number", step: "0.1", required: true },
];

const MEMBER_FIELDS: Field[] = [
  { name: "first_name", label: "First name", type: "text", required: true },
  { name: "last_name", label: "Last name", type: "text", required: true },
  { name: "photo", label: "Photo", type: "image", maxSize: 512, help: "A clear head-and-shoulders picture works best. Shown to everyone next to the member's name; members without one show their initials." },
  { name: "handicap_id", label: "Handicap ID", type: "text", help: "Shown only to signed-in members." },
  { name: "handicap_index", label: "Current index", type: "number", step: "0.1" },
  { name: "index_updated", label: "Index as of", type: "text", placeholder: "Oct 28" },
  { name: "email", label: "Email", type: "text", help: "Shown only to signed-in members. A member signs in with this address to see the contact list." },
  { name: "mobile", label: "Mobile", type: "text", help: "Shown only to signed-in members." },
  { name: "player_key", label: "BlueGolf player ID", type: "text", help: "Connects the member to their tournament history. Copy it from the same field under POY standings." },
];

function AdminPage() {
  const auth = useAuth();
  const { tab } = Route.useSearch();
  const active: TabId = TABS.find((t) => t.id === tab)?.id ?? "tournaments";

  if (!auth.ready || (auth.isSignedIn && !auth.roleChecked)) {
    return (
      <div className="grid place-items-center py-32 text-muted-foreground">
        <Loader2 className="size-6 animate-spin" aria-label="Loading" />
      </div>
    );
  }

  if (!auth.isOrganizer) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <h1 className="text-2xl font-semibold">This account can't update the site</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {auth.email ? `${auth.email} isn't on the organizer list. ` : ""}
          Ask a BAGG organizer to add your email address, then sign in again.
        </p>
        <div className="mt-6 flex justify-center gap-2">
          <Button variant="outline" onClick={() => void auth.signOut().then(() => window.location.assign("/"))}>
            Sign out
          </Button>
          <Button asChild>
            <Link to="/">Back to the clubhouse</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-3xl font-semibold">Manage site</h1>
      <p className="mt-1 text-sm text-muted-foreground">Signed in as {auth.email}. Everything you save shows on the site right away.</p>

      <nav aria-label="Sections" className="-mx-4 mt-6 flex gap-2 overflow-x-auto px-4 pb-2">
        {TABS.map((t) => (
          <Link
            key={t.id}
            from={Route.fullPath}
            to="."
            search={{ tab: t.id }}
            data-on={active === t.id}
            className="shrink-0 rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-muted-foreground data-[on=true]:border-primary data-[on=true]:bg-primary data-[on=true]:text-primary-foreground"
          >
            {t.label}
          </Link>
        ))}
      </nav>

      <div className="mt-6">
        {active === "tournaments" ? (
          <ResourceManager
            table="tournaments"
            singular="tournament"
            intro="Add each tournament once. It moves from “Coming up” to “Results” on its own after the day of play."
            fields={TOURNAMENT_FIELDS}
            defaults={{ kind: "tournament", tentative: false }}
            orderBy="event_date"
            ascending={false}
            titleOf={(r) => str(r["name"])}
            subtitleOf={(r) => [formatDate(str(r["event_date"])), str(r["course"])].filter(Boolean).join(" · ")}
          />
        ) : null}
        {active === "history" ? (
          <ResourceManager
            table="past_results"
            singular="past result"
            intro="Winners from earlier seasons shown on the Past Tournaments & Winners page. Seasons from 2025 on come from the Tournaments tab instead."
            fields={PAST_RESULT_FIELDS}
            orderBy="season"
            ascending={false}
            defaults={{ category: "tournament", major: false, sort_order: 0 }}
            titleOf={(r) => str(r["name"])}
            subtitleOf={(r) => [String(r["season"]), str(r["winner"]) || "Winner not recorded"].join(" · ")}
          />
        ) : null}
        {active === "news" ? (
          <ResourceManager
            table="posts"
            singular="update"
            intro="Short announcements for members. The newest shows first; pinned ones stay on top."
            fields={POST_FIELDS}
            orderBy="published_on"
            ascending={false}
            defaults={{ published_on: new Date().toLocaleDateString("en-CA") }}
            titleOf={(r) => str(r["title"])}
            subtitleOf={(r) => formatDate(str(r["published_on"])) + (r["pinned"] === true ? " · Pinned" : "")}
          />
        ) : null}
        {active === "guidelines" ? (
          <ResourceManager
            table="guidelines"
            singular="section"
            intro="Sections of the Members Handbook and the Bylaws shown on the Guidelines page. Edit the text here when a document is amended."
            fields={GUIDELINE_FIELDS}
            orderBy="sort_order"
            ascending
            defaults={{ document: "handbook", sort_order: 0 }}
            titleOf={(r) => str(r["title"])}
            subtitleOf={(r) => [GUIDE_DOCUMENTS.find((doc) => doc.id === r["document"])?.short ?? "", str(r["reference"]), str(r["topic"])].filter(Boolean).join(" · ")}
          />
        ) : null}
        {active === "requests" ? (
          <ResourceManager
            table="membership_requests"
            singular="request"
            intro="Private requests submitted through Join BAGG, newest first. Open Edit to read the full details; submitting a request does not add someone to the member roster."
            fields={[
              { name: "name", label: "Full name", type: "text", required: true },
              { name: "email", label: "Email", type: "text", required: true },
              { name: "phone", label: "Phone", type: "text" },
              { name: "first_name", label: "First name", type: "text" },
              { name: "last_name", label: "Last name", type: "text" },
              ...membershipQuestions.map((question) => ({ name: question.name, label: question.label, type: "textarea" as const })),
              { name: "city", label: "City", type: "text" },
              { name: "golf_background", label: "Golf background", type: "textarea" },
              { name: "message", label: "Message", type: "textarea" },
            ]}
            orderBy="created_at"
            ascending={false}
            titleOf={(r) => str(r["name"])}
            subtitleOf={(r) => [str(r["email"]), str(r["city"]), formatDate(str(r["created_at"]).slice(0, 10))].filter(Boolean).join(" · ")}
          />
        ) : null}
        {active === "photos" ? <AlbumsManager /> : null}
        {active === "honors" ? (
          <ResourceManager
            table="honors"
            singular="honor"
            intro="Player of the Year, Most Improved Player and other season awards."
            fields={HONOR_FIELDS}
            orderBy="season"
            ascending={false}
            defaults={{ season: new Date().getFullYear(), sort_order: 0 }}
            titleOf={(r) => str(r["winner_name"])}
            subtitleOf={(r) => `${String(r["season"])} · ${str(r["award"])}`}
          />
        ) : null}
        {active === "settings" ? <SettingsManager /> : null}
        {active === "standings" ? <ResourceManager table="poy_standings" singular="player standing" intro="Copied BlueGolf standings. Keep the official points total and update tournament outcomes to recalculate wins and top tens." fields={STANDINGS_FIELDS} orderBy="rank" ascending defaults={{ season: new Date().getFullYear(), refreshed_on: new Date().toLocaleDateString("en-CA"), details_available: true }} titleOf={(r) => str(r["player_name"])} subtitleOf={(r) => `${String(r["season"])} · #${String(r["rank"])} · ${String(r["points"])} points`} /> : null}
        {active === "mip" ? <ResourceManager table="mip_standings" singular="most improved entry" intro="The year-end NCGA Most Improved Golfer report, shown under Standings. Enter each roster member's starting and ending Handicap Index; the ranking and improvement factor are worked out automatically." fields={MIP_FIELDS} orderBy="season" ascending={false} defaults={{ season: new Date().getFullYear() }} titleOf={(r) => str(r["player_name"])} subtitleOf={(r) => `${String(r["season"])} · ${String(r["start_index"])} → ${String(r["end_index"])}`} /> : null}
        {active === "members" ? <ResourceManager table="members" singular="member" intro="The club roster shown on the Members page. Photos show to everyone; emails, phone numbers and Handicap IDs are visible only to signed-in members." fields={MEMBER_FIELDS} orderBy="last_name" ascending titleOf={(r) => `${str(r["first_name"])} ${str(r["last_name"])}`} subtitleOf={(r) => [r["handicap_index"] == null ? "" : `Index ${String(r["handicap_index"])}`, str(r["email"])].filter(Boolean).join(" · ")} /> : null}
        {active === "organizers" ? <OrganizersManager /> : null}
      </div>
    </div>
  );
}

function AlbumsManager() {
  const tournaments = useQuery({
    queryKey: ["admin", "tournament-options"],
    queryFn: async () => {
      const { data, error } = await supabase.from("tournaments").select("id, name, event_date").order("event_date", { ascending: false });
      if (error) throw new Error(error.message);
      return data;
    },
  });
  const fields: Field[] = [
    { name: "title", label: "Album title", type: "text", required: true },
    { name: "category", label: "Type", type: "select", required: true, options: [...ALBUM_CATEGORIES] },
    { name: "event_date", label: "Date", type: "date" },
    {
      name: "tournament_id",
      label: "Tournament",
      type: "select",
      help: "Adds a Photos button to that tournament.",
      options: (tournaments.data ?? []).map((t) => ({ value: t.id, label: `${t.name} (${formatDate(t.event_date, { month: "short", year: "numeric" })})` })),
    },
    { name: "description", label: "Description", type: "textarea" },
    { name: "external_url", label: "Link to a full album elsewhere", type: "url", help: "For example a shared Google Photos album." },
    { name: "cover_image", label: "Cover photo", type: "image" },
  ];
  return (
    <ResourceManager
      table="albums"
      singular="album"
      intro="Create an album for each tournament or event, then add its photos and videos."
      fields={fields}
      orderBy="created_at"
      ascending={false}
      defaults={{ category: "tournament" }}
      titleOf={(r) => str(r["title"])}
      subtitleOf={(r) => [categoryLabel(str(r["category"])), formatDate(str(r["event_date"]))].filter(Boolean).join(" · ")}
      rowActions={(r: Row) => <AlbumMediaButton albumId={r.id} albumTitle={str(r["title"])} />}
      linkedFiles={async (r: Row) => {
        const { data, error } = await supabase.from("media_items").select("src, poster").eq("album_id", r.id);
        if (error) throw new Error(error.message);
        return data.flatMap((item) => [item.src, item.poster]);
      }}
    />
  );
}

function SettingsManager() {
  const queryClient = useQueryClient();
  const [values, setValues] = useState<FormValues | null>(null);
  const current = useQuery({
    queryKey: ["admin", "site_settings"],
    queryFn: async () => {
      const { data, error } = await supabase.from("site_settings").select("*").maybeSingle();
      if (error) throw new Error(error.message);
      return data;
    },
  });
  useEffect(() => {
    if (current.isSuccess && values === null) setValues(toFormValues(SETTINGS_FIELDS, current.data));
  }, [current.isSuccess, current.data, values]);

  const save = useMutation({
    mutationFn: async () => {
      const { error } = await db.from("site_settings").upsert({ id: true, ...toRowValues(SETTINGS_FIELDS, values ?? {}) });
      if (error) throw new Error(error.message);
    },
    onSuccess: async () => {
      toast.success("Saved. The site is updated.");
      await queryClient.invalidateQueries();
    },
    onError: () => toast.error("That didn't save. Please check the links and try again."),
  });

  if (!values) return <p className="text-sm text-muted-foreground">Loading…</p>;
  return (
    <form
      onSubmit={(e: FormEvent) => {
        e.preventDefault();
        save.mutate();
      }}
      className="space-y-6 rounded-xl border border-border bg-card p-5"
    >
      <p className="text-sm text-muted-foreground">
        Paste BlueGolf links once here. Standings, registration and results then always come from BlueGolf.
      </p>
      <ResourceForm fields={SETTINGS_FIELDS} values={values} onChange={setValues} idPrefix="settings" />
      <Button type="submit" disabled={save.isPending}>
        Save
      </Button>
    </form>
  );
}

function OrganizersManager() {
  const queryClient = useQueryClient();
  const auth = useAuth();
  const [email, setEmail] = useState("");
  const list = useQuery({
    queryKey: ["admin", "organizer_emails"],
    queryFn: async () => {
      const { data, error } = await supabase.from("organizer_emails").select("email").order("email");
      if (error) throw new Error(error.message);
      return data;
    },
  });
  const add = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("organizer_emails").insert({ email: email.trim().toLowerCase() });
      if (error) throw new Error(error.message);
    },
    onSuccess: async () => {
      setEmail("");
      toast.success("Organizer added. They can sign in with that email address.");
      await queryClient.invalidateQueries({ queryKey: ["admin", "organizer_emails"] });
    },
    onError: () => toast.error("That address couldn't be added. It may already be on the list."),
  });
  const remove = useMutation({
    mutationFn: async (target: string) => {
      const { error } = await supabase.from("organizer_emails").delete().eq("email", target);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin", "organizer_emails"] }),
    onError: () => toast.error("That address couldn't be removed."),
  });

  return (
    <section className="space-y-5">
      <p className="text-sm text-muted-foreground">People on this list can update the site after signing in with that email address.</p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (email.trim()) add.mutate();
        }}
        className="space-y-1.5"
      >
        <Label htmlFor="organizer-email">Add an organizer</Label>
        <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
          <Input id="organizer-email" type="email" required placeholder="name@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          <Button type="submit" disabled={add.isPending}>
            Add
          </Button>
        </div>
      </form>
      <ul className="divide-y divide-border rounded-xl border border-border bg-card">
        {(list.data ?? []).map((o) => (
          <li key={o.email} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 p-4">
            <span className="truncate">{o.email}</span>
            {o.email === auth.email?.toLowerCase() ? (
              <span className="text-xs text-muted-foreground">You</span>
            ) : (
              <Button variant="ghost" size="icon" aria-label={`Remove ${o.email}`} onClick={() => remove.mutate(o.email)}>
                <Trash2 aria-hidden="true" />
              </Button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
