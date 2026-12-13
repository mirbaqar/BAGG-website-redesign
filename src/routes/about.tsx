import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { BookOpen, Mail, UserPlus } from "lucide-react";

import groupPhoto from "@/assets/bagg-group-carts.jpg.asset.json";
import { RouteError, RouteNotFound } from "@/components/route-states";
import { PageIntro } from "@/components/site-chrome";
import { Button } from "@/components/ui/button";
import { settingsQuery } from "@/lib/queries";

export const Route = createFileRoute("/about")({
  loader: ({ context: { queryClient } }) => queryClient.ensureQueryData(settingsQuery),
  head: () => ({
    meta: [
      { title: "About BAGG | Bay Area Golf Group" },
      { name: "description", content: "Bay Area Golf Group: old and new friends playing golf together with a little competitive spirit and a lifetime of memories. A registered NCGA club." },
      { property: "og:title", content: "About BAGG | Bay Area Golf Group" },
      { property: "og:description", content: "Old and new friends playing golf together with a little competitive spirit and a lifetime of memories." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AboutPage,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function AboutPage() {
  const { data: settings } = useSuspenseQuery(settingsQuery);
  return (
    <div>
      <PageIntro eyebrow="The club" title="About BAGG">
        Old and new friends playing golf together with a little competitive spirit and a lifetime of memories.
      </PageIntro>
      <div className="mx-auto grid max-w-5xl gap-10 px-4 py-10 md:grid-cols-2 md:items-center">
        <img
          src={groupPhoto.url}
          alt="BAGG members before a round"
          className="aspect-[4/3] w-full rounded-2xl object-cover shadow-card"
        />
        <div>
          <h2 className="text-2xl font-semibold">Golf, played together</h2>
          <p className="mt-3 text-foreground/85">
            From familiar faces to new friendships, BAGG brings golfers together across the San Francisco
            Bay Area. We enjoy the game, share a little friendly competition, and make memories that last
            long after the final putt.
          </p>
          <p className="mt-3 text-foreground/85">
            BAGG is a registered NCGA club. We organize tournaments among our members throughout the year,
            with registration, live scoring, results and Player of the Year points handled through BlueGolf.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {settings?.join_url ? (
              <Button asChild>
                <a href={settings.join_url} target="_blank" rel="noreferrer">
                  <UserPlus aria-hidden="true" />
                  Join BAGG
                </a>
              </Button>
            ) : null}
            <Button asChild variant="outline">
              <Link to="/guidelines">
                <BookOpen aria-hidden="true" />
                Club guidelines
              </Link>
            </Button>
            {settings?.contact_email ? (
              <Button asChild variant="outline">
                <a href={`mailto:${settings.contact_email}`}>
                  <Mail aria-hidden="true" />
                  Contact us
                </a>
              </Button>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
