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