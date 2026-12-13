import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Pin } from "lucide-react";

import { RouteError, RouteNotFound } from "@/components/route-states";
import { PageIntro } from "@/components/site-chrome";
import { formatDate } from "@/lib/dates";
import { postsQuery } from "@/lib/queries";

export const Route = createFileRoute("/news")({
  loader: ({ context: { queryClient } }) => queryClient.ensureQueryData(postsQuery),
  head: () => ({
    meta: [
      { title: "Club news | BAGG" },
      { name: "description", content: "Announcements and updates for Bay Area Golf Group members." },
      { property: "og:title", content: "Club news | BAGG" },
      { property: "og:description", content: "Announcements and updates for Bay Area Golf Group members." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: NewsPage,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function NewsPage() {
  const { data: posts } = useSuspenseQuery(postsQuery);
  return (
    <div>
      <PageIntro eyebrow="Updates" title="Club news">
        Announcements from the BAGG organizers.
      </PageIntro>
      <div className="mx-auto max-w-3xl space-y-4 px-4 py-10">
        {posts.length === 0 ? <p className="text-muted-foreground">No announcements yet.</p> : null}
        {posts.map((post) => (
          <article key={post.id} className="rounded-2xl border border-border bg-card p-6 shadow-card">
            <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              {formatDate(post.published_on, { month: "long", day: "numeric", year: "numeric" })}
              {post.pinned ? (
                <span className="flex items-center gap-1 rounded-full bg-accent px-2 py-0.5 text-accent-foreground">
                  <Pin className="size-3" aria-hidden="true" />
                  Pinned
                </span>
              ) : null}
            </p>
            <h2 className="mt-2 text-2xl font-semibold">{post.title}</h2>
            <p className="mt-2 whitespace-pre-line text-foreground/85">{post.body}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
