import { supabase } from "@/integrations/supabase/client";

import { signPublishedMedia } from "./media.functions";

export const MEDIA_BUCKET = "club-media";

/** A stored value is either a ready-to-use link or the path of an uploaded file. */
export function isDirectUrl(value: string): boolean {
  return value.startsWith("/") || /^https?:\/\//i.test(value);
}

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
  // Organizer previews keep using the authenticated Storage API; its policies
  // reject ordinary signed-in users and cannot be bypassed by client state.
  const { data, error } = await supabase.storage.from(MEDIA_BUCKET).createSignedUrls(remaining, 60 * 60 * 24);
  if (error) {
    console.error("Could not load club media", error.message);
    return out;
  }
  for (const item of data) {
    if (item.path && item.signedUrl) out.set(item.path, item.signedUrl);
  }
  return out;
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
