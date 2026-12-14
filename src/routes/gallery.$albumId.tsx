import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ChevronLeft, ChevronRight, ExternalLink, Play, X } from "lucide-react";
import { useEffect, useState } from "react";

import { categoryLabel } from "@/components/album-card";
import { RouteError, RouteNotFound } from "@/components/route-states";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { formatDate } from "@/lib/dates";
import { isDirectUrl, videoEmbedUrl } from "@/lib/media";
import { albumQuery, type MediaItem } from "@/lib/queries";

export const Route = createFileRoute("/gallery/$albumId")({
  loader: async ({ context: { queryClient }, params }) => {
    const data = await queryClient.ensureQueryData(albumQuery(params.albumId));
    if (!data) throw notFound();
    return { title: data.album.title };
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.title} | BAGG photos` },
          { name: "description", content: `Photos and videos from ${loaderData.title}, Bay Area Golf Group.` },
          { property: "og:title", content: `${loaderData.title} | BAGG photos` },
          { property: "og:description", content: `Photos and videos from ${loaderData.title}.` },
          { property: "og:type", content: "article" },
          { name: "twitter:card", content: "summary" },
        ]
      : [{ title: "Album | BAGG" }, { name: "robots", content: "noindex" }],
  }),
  component: AlbumPage,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function AlbumPage() {
  const { albumId } = Route.useParams();
  const { data } = useSuspenseQuery(albumQuery(albumId));
  const [open, setOpen] = useState<number | null>(null);
  const items = data?.items ?? [];
  const current = open === null ? undefined : items[open];

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") setOpen((i) => (i === null ? i : (i + 1) % items.length));
      if (e.key === "ArrowLeft") setOpen((i) => (i === null ? i : (i - 1 + items.length) % items.length));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, items.length]);

  if (!data) return <RouteNotFound />;
  const { album } = data;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Link to="/gallery" className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
        <ArrowLeft className="size-4" aria-hidden="true" />
        All albums
      </Link>
      <div className="mt-4 grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            {categoryLabel(album.category)}
            {album.event_date ? <> · <span className="font-bold text-foreground">{formatDate(album.event_date, { month: "long", day: "numeric", year: "numeric" })}</span></> : null}
          </p>
          <h1 className="mt-1 text-3xl font-semibold sm:text-4xl">{album.title}</h1>
          {album.description ? <p className="mt-2 max-w-2xl text-muted-foreground">{album.description}</p> : null}
        </div>
        {album.external_url ? (
          <Button asChild variant="outline">
            <a href={album.external_url} target="_blank" rel="noreferrer">
              Full album
              <ExternalLink aria-hidden="true" />
            </a>
          </Button>
        ) : null}
      </div>

      {items.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-dashed border-border bg-card p-6 text-muted-foreground">
          Photos for this album are on their way.
        </p>
      ) : (
        <ul className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((item, i) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => setOpen(i)}
                aria-label={item.kind === "photo" ? item.caption || `Open photo ${i + 1}` : `Play video${item.caption ? `: ${item.caption}` : ` ${i + 1}`}`}
                className="group relative block aspect-square w-full overflow-hidden rounded-xl bg-secondary focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring"
              >
                {item.kind === "photo" || item.poster ? (
                  <img
                    src={item.kind === "photo" ? item.src : (item.poster ?? "")}
                    alt={item.kind === "photo" ? item.caption : ""}
                    loading={i < 4 ? "eager" : "lazy"}
                    className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <span className="block size-full bg-fairway" />
                )}
                {item.kind === "photo" ? null : (
                  <span className="absolute inset-0 grid place-items-center">
                    <span className="grid size-14 place-items-center rounded-full bg-fairway/80 text-fairway-foreground shadow-card">
                      <Play className="size-7 translate-x-0.5" aria-hidden="true" />
                    </span>
                  </span>
                )}
                {item.caption ? (
                  <span className="absolute inset-x-0 bottom-0 bg-fairway/80 px-2.5 py-1.5 text-left text-xs font-medium leading-snug text-fairway-foreground line-clamp-2">
                    {item.caption}
                  </span>
                ) : null}
              </button>
            </li>
          ))}
        </ul>
      )}

      <Dialog open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="max-w-[min(96vw,72rem)] gap-0 border-0 bg-fairway p-0 text-fairway-foreground [&>button:last-child]:hidden">
          <DialogTitle className="sr-only">{current?.caption || album.title}</DialogTitle>
          <DialogDescription className="sr-only">
            Item {(open ?? 0) + 1} of {items.length}
          </DialogDescription>
          <div className="relative grid min-h-[40vh] place-items-center">
            {current ? <Viewer item={current} /> : null}
            <button type="button" aria-label="Close" onClick={() => setOpen(null)} className="absolute right-2 top-2 grid size-11 place-items-center rounded-full bg-fairway/70">
              <X className="size-5" aria-hidden="true" />
            </button>
            {items.length > 1 ? (
              <>
                <button type="button" aria-label="Previous" onClick={() => setOpen((i) => (i === null ? i : (i - 1 + items.length) % items.length))} className="absolute left-2 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-fairway/70">
                  <ChevronLeft className="size-6" aria-hidden="true" />
                </button>
                <button type="button" aria-label="Next" onClick={() => setOpen((i) => (i === null ? i : (i + 1) % items.length))} className="absolute right-2 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-fairway/70">
                  <ChevronRight className="size-6" aria-hidden="true" />
                </button>
              </>
            ) : null}
          </div>
          <p className="px-4 py-3 text-sm text-fairway-foreground/80">
            {current?.caption ? `${current.caption} · ` : ""}
            {(open ?? 0) + 1} of {items.length}
          </p>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Viewer({ item }: { item: MediaItem }) {
  if (item.kind === "photo") {
    return <img src={item.src} alt={item.caption} className="max-h-[80vh] w-full object-contain" />;
  }
  const embed = videoEmbedUrl(item.src);
  if (embed) {
    return (
      <iframe
        src={embed}
        title={item.caption || "Video"}
        allow="accelerometer; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
        className="aspect-video w-full"
      />
    );
  }
  if (isDirectUrl(item.src) && !/\.(mp4|webm|mov|m4v)(\?|$)/i.test(item.src) && !item.src.includes("/storage/")) {
    return (
      <Button asChild className="my-16 bg-gold text-gold-foreground hover:bg-gold/90">
        <a href={item.src} target="_blank" rel="noreferrer">
          Watch video
          <ExternalLink aria-hidden="true" />
        </a>
      </Button>
    );
  }
  return <video src={item.src} controls playsInline preload="metadata" {...(item.poster ? { poster: item.poster } : {})} className="max-h-[80vh] w-full" />;
}
