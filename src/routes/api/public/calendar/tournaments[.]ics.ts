import { createClient } from "@supabase/supabase-js";
import { createFileRoute } from "@tanstack/react-router";

import type { Database } from "@/integrations/supabase/types";
import { buildTournamentCalendar } from "@/lib/calendar";

export const Route = createFileRoute("/api/public/calendar/tournaments.ics")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const supabaseUrl = process.env["SUPABASE_URL"];
        const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
        if (!supabaseUrl || !key) {
          return new Response("Calendar temporarily unavailable", { status: 503 });
        }

        const supabasePublic = createClient<Database>(supabaseUrl, key, {
          auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
          global: {
            fetch: (input, init) => {
              const headers = new Headers(init?.headers);
              if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
                headers.delete("Authorization");
              }
              headers.set("apikey", key);
              return fetch(input, { ...init, headers });
            },
          },
        });
        const { data, error } = await supabasePublic
          .from("tournaments")
          .select(
            "id, name, event_date, course, city, format, details, kind, tentative, bluegolf_url, results_url, created_at, updated_at",
          )
          .order("event_date")
          .order("id");

        if (error) {
          console.error("[calendar] Tournament feed query failed:", error.message);
          return new Response("Calendar temporarily unavailable", { status: 503 });
        }

        const calendar = buildTournamentCalendar(data, {
          generatedAt: new Date(),
          siteUrl: new URL(request.url).origin,
        });
        return new Response(calendar, {
          headers: {
            "Content-Type": "text/calendar; charset=utf-8",
            "Content-Disposition": 'inline; filename="bagg-tournaments.ics"',
            "Cache-Control": "public, max-age=300",
            "X-Content-Type-Options": "nosniff",
          },
        });
      },
    },
  },
});
