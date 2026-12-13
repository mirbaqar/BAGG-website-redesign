import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

import { allowedMediaPaths, PUBLIC_LINK_SECONDS } from "./media-access";

export async function signPublishedPaths(paths: string[]): Promise<{ path: string; signedUrl: string }[]> {
  if (paths.length === 0) return [];
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("Club media is unavailable.");
  const publicClient = createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => {
      const headers = new Headers(init?.headers);
      if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
      headers.set("apikey", key);
      return fetch(input, { ...init, headers });
    } },
  });
  // Always check publication as a visitor, never with privileged access.
  const { data, error } = await publicClient.rpc("published_media_paths", { requested_paths: paths });
  if (error) throw new Error("Club media is unavailable.");
  const allowed = allowedMediaPaths(paths, data);
  if (allowed.length === 0) return [];
  // Privileged signing is allowed only AFTER the public reference lookup.
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const result = await supabaseAdmin.storage.from("club-media").createSignedUrls(allowed, PUBLIC_LINK_SECONDS);
  if (result.error) throw new Error("Club media is unavailable.");
  return result.data.flatMap((item) => item.path && item.signedUrl ? [{ path: item.path, signedUrl: item.signedUrl }] : []);
}