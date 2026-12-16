import { z } from "zod";

// Only normalized storage paths in the fixed club bucket are accepted.
export const mediaPathsSchema = z.object({
  paths: z.array(z.string().min(1).max(1024).refine(
    (path) => !path.startsWith("/") && !path.includes(":") && !path.includes("\\") && !/[\x00-\x1f]/.test(path) && path.split("/").every((part) => part !== ".." && part !== "." && part !== ""),
    "Invalid media path",
  )).max(100),
});

export function allowedMediaPaths(requested: string[], published: { path: string }[]): string[] {
  const allowed = new Set(published.map((row) => row.path));
  return [...new Set(requested)].filter((path) => allowed.has(path));
}

/**
 * Visitor links are short-lived, and a replaced or removed photo's file is deleted so its old links stop at once.
 * Organizer previews of unpublished uploads use no link at all: the file is fetched with the organizer's session.
 */
export const PUBLIC_LINK_SECONDS = 60 * 60;

/** A stored value is either a ready-to-use link or the path of an uploaded file. */
export function isDirectUrl(value: string): boolean {
  return value.startsWith("/") || /^https?:\/\//i.test(value);
}

/** The uploaded files among stored values, so deleting content also deletes its files. */
export function uploadedFilePaths(values: unknown[]): string[] {
  return [...new Set(values.filter((v): v is string => typeof v === "string" && v !== "" && !isDirectUrl(v)))];
}

/** Uploads that nothing on the site points at any more; a file still in use elsewhere (such as an album cover) is kept. */
export function unusedUploads(candidates: unknown[], stillUsed: Iterable<string | null>): string[] {
  const used = new Set(stillUsed);
  return uploadedFilePaths(candidates).filter((path) => !used.has(path));
}
