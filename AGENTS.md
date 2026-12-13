<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Home announcements stay in `posts` and use `AnnouncementCard` for independent accessible Read more / Show less controls; season recaps distinguish recorded POY finishes from tournament flight wins.

- Membership requests use shared question definitions and validation in `src/lib/membership.ts` (form, organizer fields and email stay aligned), a public submit-only server function, and an organizer-only table; owner email notifications follow a successful save so delivery failure never loses a request.

- Public pages read content through `src/lib/queries.ts` (route loader + `useSuspenseQuery`), using public projections for settings and honors; organizer writes remain client-side with row-level security.
- Organizer access = `admin` role in `user_roles`, granted by database triggers from the `organizer_emails` list (confirmed emails only). Never check organizer status from client storage. `has_role` answers only for the caller's own id.
- The `club-media` bucket is private (workspace blocks public buckets). Store the file path in the row and turn it into a signed link with `resolveMedia` in `src/lib/media.ts`; values starting with `/` or `http` are used as-is. Link lifetimes are short constants in `media-access.ts`; `ResourceManager` deletes a row's uploaded files with it (`linkedFiles` for child rows).
- Public settings queries use the explicit `public_site_settings` projection; only organizers read the base settings table, so private contact details never reach public pages.
- Visitors obtain media links through `media.functions.ts`, which checks requested paths against public content before privileged signing; direct storage reads are organizer-only to prevent bucket enumeration and unpublished downloads.
- Tournament status and "next tournament" rules live in `src/lib/tournaments.ts` with tests in `src/test/tournaments.test.ts`; dates are compared as YYYY-MM-DD in Pacific time (`src/lib/dates.ts`) so server and browser render the same.
- `tournamentDays` expands stored round details inside one calendar card (one event, one registration link); `tournamentEndDate` reads a same-month date range from `details` so multi-day cards show every day.
- BlueGolf remains the official source; copy tournament summaries into `tournaments` and POY snapshots into `poy_standings` because direct embedding is blocked. Preserve official POY rank and points; do not derive overall tournament winners from POY contest places.
- POY outcomes use `Date | Tournament | Place | Points | Score` lines; `src/lib/standings.ts` derives wins (1 and T1) and top tens (including wins and T10), with tests in `src/test/standings.test.ts`. Missing breakdowns display unavailable metrics, not zero.
- Organizer screens are driven by field lists in `src/routes/admin.tsx` through `ResourceManager`; add a field there rather than writing a new form.
- BlueGolf season schedule links are built per year in `src/lib/bluegolf.ts`; the Tournaments page shows one tab per season from `scheduleSeasons` (current and previous year, plus any later year with stored rows, minus missing years), picked by the optional `season` search param and defaulting to the season of the next calendar entry. Each tab lists that year's `tournaments` rows, past and upcoming together, so a new year needs no code change.
- `tournaments.kind` separates BAGG tournaments from club events and non-BAGG events (`KIND_LABEL`); only `kind = tournament` is featured as the next tournament (`nextTournament`). `tentative` only adds a badge. The Register button is driven solely by `bluegolf_url` being set.
- Course logos are CDN assets matched to the typed course name by keyword in `src/lib/courses.ts` (tests in `src/test/courses.test.ts`) and rendered with `CourseLogo`; no logo column exists, so add a course by adding an asset and a keyword.

- Organizer numeric fields accept an optional `step`; POY points use decimal precision so official fractional totals remain editable.
- The Standings page picks a POY season from the optional `season` search param (latest stored season by default); ranking movement compares `player_key` ranks with the stored previous season (`rankMovement`/`seasonRanks`), shown as unavailable when that season is not stored.
- Points-only POY entries where BlueGolf lists every player as place 1 (bonus or league point allocations) are stored with place `—` so they never count as wins or top tens.
- The roster lives in `members`; visitors read only the `public_members` projection (name, index, `player_key`), while email, mobile and Handicap ID come from the base table, readable only when `is_club_member()` (confirmed sign-in email on the roster) or organizer. Never add contact fields to the projection.
- A member's tournament history is joined to `poy_standings` by `player_key`; career totals, search and sort rules live in `src/lib/members.ts` with tests in `src/test/members.test.ts`. Members page search and sort use the optional `q`, `sort` and `dir` search params; column headers and the Sort by menu share `sortMembers`, and names sort as displayed (first name first).
- After sign-in, organizers go to Manage site and everyone else to Members; the header shows Manage site only to organizers.
- Handbook and bylaws text lives in `guidelines` rows (one per section, public read, organizer write), not in code; the body uses the plain-text layout parsed by `parseBody` (`## `, `- `, `1.`, `a | b`), and search ranking, synonyms and excerpts live in `src/lib/guidelines.ts` with tests in `src/test/guidelines.test.ts`. The original PDFs are CDN assets under `src/assets`.
- Archive media brought over from the old site are CDN assets under `src/assets/gallery`, stored in `media_items` as their `/__l5e/...` links; a video's optional `poster` (still image) is shown on its tile and in the player so tiles are never blank.
- The Guidelines page keeps search text, document and topic in the optional `q`, `doc` and `topic` search params; a section link is the page hash (`sectionAnchor`). `/news` redirects to `/guidelines`; announcements (`posts`) show on the home page only.
- Pre-calendar seasons live in `past_results` (public read, organizer write; `category` tournament/award), shown at `/past-tournaments`, linked only from Tournaments; rules in `src/lib/history.ts`, tests in `src/test/history.test.ts`.
