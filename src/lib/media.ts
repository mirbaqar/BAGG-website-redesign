import { supabase } from "@/integrations/supabase/client";

import { isDirectUrl, unusedUploads, uploadedFilePaths } from "./media-access";
import { signPublishedMedia } from "./media.functions";

export { isDirectUrl };

export const MEDIA_BUCKET = "club-media";

export async function signPaths(paths: string[]): Promise<Map<string, string>> {
  const out = new Map<string, string>();
  const unique = [...new Set(paths.filter((p) => p && !isDirectUrl(p)))];
  if (unique.length === 0) return out;
  for (let offset = 0; offset < unique.length; offset += 100) {
    const links = await signPublishedMedia({ data: { paths: unique.slice(offset, offset + 100) } });
    for (const item of links) out.set(item.path, item.signedUrl);
  }
  const remaining = unique.filter((path) => !out.has(path));
  if (remaining.length === 0) return out;
  const { data: session } = await supabase.auth.getSession();
  if (!session.session) return out;
  if (typeof window === "undefined") return out;
  // Organizer previews of unpublished uploads are fetched with the organizer's own session, so
  // no shareable link exists: storage checks the organizer role on every request.
  await Promise.all(remaining.map(async (path) => {
    const { data, error } = await supabase.storage.from(MEDIA_BUCKET).download(path);
    if (error) console.error("Could not load club media", error.message);
    else out.set(path, URL.createObjectURL(data));
  }));
  return out;
}

/**
 * Deletes uploaded files that content stopped using (a replaced or removed photo), so links
 * already handed out stop working at once. A file still used elsewhere is kept, and nothing
 * is deleted when that cannot be checked.
 */
export async function removeUnusedUploads(candidates: unknown[]): Promise<void> {
  const paths = uploadedFilePaths(candidates);
  for (let offset = 0; offset < paths.length; offset += 100) {
    const batch = paths.slice(offset, offset + 100);
    const [published, posters] = await Promise.all([
      supabase.rpc("published_media_paths", { requested_paths: batch }),
      supabase.from("media_items").select("poster").in("poster", batch),
    ]);
    if (published.error || posters.error) {
      console.error("Could not check which uploads are still in use");
      continue;
    }
    const unused = unusedUploads(batch, [...published.data.map((row) => row.path), ...posters.data.map((row) => row.poster)]);
    if (unused.length === 0) continue;
    const { error } = await supabase.storage.from(MEDIA_BUCKET).remove(unused);
    if (error) console.error("Could not delete replaced uploads", error.message);
  }
}

/** Replaces uploaded-file paths in the given columns with viewable links. */
export async function resolveMedia<T extends object>(rows: T[], keys: (keyof T)[]): Promise<T[]> {
  const paths: string[] = [];
  for (const row of rows) {
    for (const key of keys) {
      const v = row[key];
      if (typeof v === "string") paths.push(v);
    }
  }
  const signed = await signPaths(paths);
  if (signed.size === 0) return rows;
  return rows.map((row) => {
    const copy = { ...row } as Record<keyof T, unknown>;
    for (const key of keys) {
      const v = row[key];
      if (typeof v === "string" && signed.has(v)) copy[key] = signed.get(v);
    }
    return copy as T;
  });
}

/** Turns a YouTube or Vimeo link into one that can play inside the page. */
export function videoEmbedUrl(src: string): string | null {
  const yt = src.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{6,})/i);
  if (yt?.[1]) return `https://www.youtube-nocookie.com/embed/${yt[1]}`;
  const vimeo = src.match(/vimeo\.com\/(?:video\/)?(\d+)/i);
  if (vimeo?.[1]) return `https://player.vimeo.com/video/${vimeo[1]}`;
  return null;
}

export function safeFileName(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9.]+/g, "-").replace(/^-+|-+$/g, "") || "file";
}
