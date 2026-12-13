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

- Public pages read content through `src/lib/queries.ts` (route loader + `useSuspenseQuery`), using public projections for settings and honors; organizer writes remain client-side with row-level security.
- Organizer access = `admin` role in `user_roles`, granted by database triggers from the `organizer_emails` list (confirmed emails only). Never check organizer status from client storage.
- The `club-media` bucket is private (workspace blocks public buckets). Store the file path in the row and turn it into a signed link with `resolveMedia` in `src/lib/media.ts`; values starting with `/` or `http` are used as-is.
- Public settings queries use the explicit `public_site_settings` projection; only organizers read the base settings table, so private contact details never reach public pages.
- Visitors obtain media links through `media.functions.ts`, which checks requested paths against public content before privileged signing; direct storage reads are organizer-only to prevent bucket enumeration and unpublished downloads.
- Tournament status and "next tournament" rules live in `src/lib/tournaments.ts` with tests in `src/test/tournaments.test.ts`; dates are compared as YYYY-MM-DD in Pacific time (`src/lib/dates.ts`) so server and browser render the same.
- BlueGolf is the source for registration, live scoring and standings: link or embed it via `BlueGolfEmbed`. The only copied data is each tournament's summary (format, flight winners, final scores) in `tournaments`, at the owner's request, because BlueGolf blocks in-page display; winners are stored one line per flight as `Flight | Winner | Score` and read by `parseWinners`.
- Organizer screens are driven by field lists in `src/routes/admin.tsx` through `ResourceManager`; add a field there rather than writing a new form.
- BlueGolf season schedule links are built per year in `src/lib/bluegolf.ts` (current and previous year only, missing years); the Tournaments page shows the current year on the page and links the previous year straight to BlueGolf in a new tab, so a new year needs no content change.
