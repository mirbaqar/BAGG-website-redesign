import { queryOptions } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

import { resolveMedia } from "./media";

export type Tournament = Tables<"tournaments">;
export type Post = Tables<"posts">;
export type Guideline = Tables<"guidelines">;
export type PastResultRow = Tables<"past_results">;
export type Album = Tables<"albums">;
export type MediaItem = Tables<"media_items">;
export type Honor = Pick<Tables<"honors">, "id" | "season" | "award" | "winner_name" | "photo" | "sort_order">;
export type SiteSettings = Pick<Tables<"site_settings">, "id" | "bluegolf_standings_url" | "bluegolf_schedule_url" | "embed_bluegolf" | "join_url" | "handbook_url" | "contact_email" | "announcement" | "updated_at">;
export type AlbumWithCount = Album & { item_count: number };

const staleTime = 5 * 60_000;

export const standingsQuery = queryOptions({
  queryKey: ["poy_standings"],
  staleTime,
  queryFn: async (): Promise<Tables<"poy_standings">[]> => {
    const { data, error } = await supabase.from("public_poy_standings").select("*").order("season", { ascending: false }).order("rank");
    if (error) throw new Error(error.message);
    return data.flatMap((row) =>
      row.id !== null && row.season !== null && row.player_key !== null && row.player_name !== null && row.rank !== null &&
      row.events_played !== null && row.points !== null && row.results !== null && row.details_available !== null && row.refreshed_on !== null
        ? [{
            id: row.id,
            season: row.season,
            player_key: row.player_key,
            player_name: row.player_name,
            rank: row.rank,
            events_played: row.events_played,
            points: row.points,
            results: row.results,
            details_available: row.details_available,
            refreshed_on: row.refreshed_on,
          }]
        : [],
    );
  },
});

export type PublicMember = { id: string; first_name: string; last_name: string; handicap_index: number | null; index_updated: string; player_key: string | null; photo: string | null };

/** Names, index and photo only; contact details stay in the members table, readable by signed-in members. */
export const membersQuery = queryOptions({
  queryKey: ["members"],
  staleTime,
  queryFn: async (): Promise<PublicMember[]> => {
    const { data, error } = await supabase.from("public_members").select("*").order("last_name").order("first_name");
    if (error) throw new Error(error.message);
    const rows: PublicMember[] = data.flatMap((row) => row.id && row.first_name !== null && row.last_name !== null ? [{ id: row.id, first_name: row.first_name, last_name: row.last_name, handicap_index: row.handicap_index, index_updated: row.index_updated ?? "", player_key: row.player_key, photo: row.photo }] : []);
    return resolveMedia(rows, ["photo"]);
  },
});

export type MemberContact = Pick<Tables<"members">, "id" | "email" | "mobile" | "handicap_id">;

/** Empty unless the signed-in person's confirmed email is on the roster (or they are an organizer). */
export const memberContactsQuery = (userId: string) =>
  queryOptions({
    queryKey: ["member-contacts", userId],
    staleTime,
    queryFn: async (): Promise<MemberContact[]> => {
      const { data, error } = await supabase.from("members").select("id, email, mobile, handicap_id");
      if (error) throw new Error(error.message);
      return data;
    },
  });

export const settingsQuery = queryOptions({
  queryKey: ["settings"],
  staleTime,
  queryFn: async (): Promise<SiteSettings | null> => {
    const { data, error } = await supabase.from("public_site_settings").select("*").maybeSingle();
    if (error) throw new Error(error.message);
    return data ? { ...data, id: data.id === true, embed_bluegolf: data.embed_bluegolf === true, announcement: data.announcement ?? "", updated_at: data.updated_at ?? "" } : null;
  },
});

export const tournamentsQuery = queryOptions({
  queryKey: ["tournaments"],
  staleTime,
  queryFn: async (): Promise<Tournament[]> => {
    const { data, error } = await supabase.from("tournaments").select("*").order("event_date");
    if (error) throw new Error(error.message);
    return resolveMedia(data, ["cover_image"]);
  },
});

export const postsQuery = queryOptions({
  queryKey: ["posts"],
  staleTime,
  queryFn: async (): Promise<Post[]> => {
    const { data, error } = await supabase
      .from("posts")
      .select("*")
      .order("pinned", { ascending: false })
      .order("published_on", { ascending: false })
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return data;
  },
});

/** Handbook and bylaws sections, in document order. */
export const guidelinesQuery = queryOptions({
  queryKey: ["guidelines"],
  staleTime,
  queryFn: async (): Promise<Guideline[]> => {
    const { data, error } = await supabase.from("guidelines").select("*").order("document", { ascending: false }).order("sort_order");
    if (error) throw new Error(error.message);
    return data;
  },
});

/** Winners and venues copied from the old BAGG site, newest season first. */
export const pastResultsQuery = queryOptions({
  queryKey: ["past_results"],
  staleTime,
  queryFn: async (): Promise<PastResultRow[]> => {
    const { data, error } = await supabase.from("past_results").select("*").order("season", { ascending: false }).order("sort_order");
    if (error) throw new Error(error.message);
    return data;
  },
});

export type MipRow = Tables<"mip_standings">;

export const mipQuery = queryOptions({
  queryKey: ["mip_standings"],
  staleTime,
  queryFn: async (): Promise<MipRow[]> => {
    const { data, error } = await supabase.from("mip_standings").select("*").order("season", { ascending: false }).order("player_name");
    if (error) throw new Error(error.message);
    return data;
  },
});

export const honorsQuery = queryOptions({
  queryKey: ["honors"],
  staleTime,
  queryFn: async (): Promise<Honor[]> => {
    const { data, error } = await supabase
      .from("public_honors")
      .select("*")
      .order("season", { ascending: false })
      .order("sort_order");
    if (error) throw new Error(error.message);
    const rows: Honor[] = data.flatMap((row) => row.id && row.season !== null && row.award !== null && row.winner_name !== null ? [{ ...row, id: row.id, season: row.season, award: row.award, winner_name: row.winner_name, sort_order: row.sort_order ?? 0 }] : []);
    return resolveMedia(rows, ["photo"]);
  },
});

export const albumsQuery = queryOptions({
  queryKey: ["albums"],
  staleTime,
  queryFn: async (): Promise<AlbumWithCount[]> => {
    const { data, error } = await supabase
      .from("albums")
      .select("*, media_items(count)")
      .order("event_date", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    const rows = data.map(({ media_items, ...album }) => ({
      ...album,
      item_count: media_items[0]?.count ?? 0,
    }));
    return resolveMedia(rows, ["cover_image"]);
  },
});

export const albumQuery = (albumId: string) =>
  queryOptions({
    queryKey: ["albums", albumId],
    staleTime,
    queryFn: async (): Promise<{ album: Album; items: MediaItem[] } | null> => {
      const { data: album, error } = await supabase.from("albums").select("*").eq("id", albumId).maybeSingle();
      if (error) throw new Error(error.message);
      if (!album) return null;
      const { data: items, error: itemsError } = await supabase
        .from("media_items")
        .select("*")
        .eq("album_id", albumId)
        .order("sort_order")
        .order("created_at");
      if (itemsError) throw new Error(itemsError.message);
      return { album, items: await resolveMedia(items, ["src", "poster"]) };
    },
  });
