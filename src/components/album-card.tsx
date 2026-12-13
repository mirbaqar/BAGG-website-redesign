import { Link } from "@tanstack/react-router";
import { Images } from "lucide-react";

import { formatDate } from "@/lib/dates";
import type { AlbumWithCount } from "@/lib/queries";

export const ALBUM_CATEGORIES = [
  { value: "tournament", label: "Tournaments" },
  { value: "club_event", label: "Club Social Events" },
  { value: "outing", label: "Group outings" },
] as const;

export function categoryLabel(value: string): string {
  return ALBUM_CATEGORIES.find((c) => c.value === value)?.label ?? "Club Social Events";
}

export function AlbumCard({ album, eager = false }: { album: AlbumWithCount; eager?: boolean }) {
  return (
    <Link
      to="/gallery/$albumId"
      params={{ albumId: album.id }}
      className="group block overflow-hidden rounded-2xl border border-border bg-card shadow-card transition-transform hover:-translate-y-0.5"
    >
      <div className="relative aspect-[4/3] bg-secondary">
        {album.cover_image ? (
          <img
            src={album.cover_image}
            alt=""
            loading={eager ? "eager" : "lazy"}
            className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="grid size-full place-items-center text-muted-foreground">
            <Images className="size-10" aria-hidden="true" />
          </div>
        )}
        <span className="absolute left-3 top-3 rounded-full bg-fairway/85 px-2.5 py-1 text-xs font-medium text-fairway-foreground">
          {categoryLabel(album.category)}
        </span>
      </div>
      <div className="p-4">
        <h3 className="truncate text-lg font-semibold">{album.title}</h3>
        {album.description ? (
          <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-foreground/80">{album.description}</p>
        ) : null}
        <p className="mt-0.5 text-sm text-muted-foreground">
          {[
            album.event_date ? formatDate(album.event_date, { month: "long", day: "numeric", year: "numeric" }) : null,
            `${album.item_count} ${album.item_count === 1 ? "item" : "items"}`,
          ]
            .filter(Boolean)
            .join(" · ")}
        </p>
      </div>
    </Link>
  );
}
