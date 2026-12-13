import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";

import { ALBUM_CATEGORIES, AlbumCard } from "@/components/album-card";
import { RouteError, RouteNotFound } from "@/components/route-states";
import { PageIntro } from "@/components/site-chrome";
import { albumsQuery } from "@/lib/queries";

export const Route = createFileRoute("/gallery/")({
  validateSearch: (search: Record<string, unknown>): { type?: string } => {
    const type = search["type"];
    return typeof type === "string" && type ? { type } : {};
  },
  loader: ({ context: { queryClient } }) => queryClient.ensureQueryData(albumsQuery),
  head: () => ({
    meta: [
      { title: "Memories | BAGG" },
      { name: "description", content: "Photos and videos from BAGG tournaments, club social events and group outings." },
      { property: "og:title", content: "Memories | BAGG" },
      { property: "og:description", content: "Photos and videos from BAGG tournaments, club social events and group outings." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: GalleryPage,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

const chip =
  "rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground data-[on=true]:border-primary data-[on=true]:bg-primary data-[on=true]:text-primary-foreground";

function GalleryPage() {
  const { data: albums } = useSuspenseQuery(albumsQuery);
  const { type } = Route.useSearch();
  const active = ALBUM_CATEGORIES.some((c) => c.value === type) ? type : undefined;
  const shown = active ? albums.filter((a) => a.category === active) : albums;

  return (
    <div>
      <PageIntro eyebrow="Photos & videos" title="Memories">
        Tournaments, club social events and group outings.
      </PageIntro>
      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="flex flex-wrap gap-2">
          <Link from={Route.fullPath} to="." search={{}} data-on={!active} className={chip}>
            All
          </Link>
          {ALBUM_CATEGORIES.map((c) => (
            <Link key={c.value} from={Route.fullPath} to="." search={{ type: c.value }} data-on={active === c.value} className={chip}>
              {c.label}
            </Link>
          ))}
        </div>
        {shown.length > 0 ? (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((album, i) => (
              <AlbumCard key={album.id} album={album} eager={i < 3} />
            ))}
          </div>
        ) : (
          <p className="mt-8 rounded-2xl border border-dashed border-border bg-card p-6 text-muted-foreground">
            No albums here yet.
          </p>
        )}
      </div>
    </div>
  );
}
