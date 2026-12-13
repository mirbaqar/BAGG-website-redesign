import { describe, expect, it } from "vitest";
import { allowedMediaPaths, mediaPathsSchema } from "@/lib/media-access";

describe("Published media access", () => {
  it("signs only requested published paths, not private uploads", () => {
    expect(allowedMediaPaths(["albums/public.jpg", "covers/private.jpg"], [{ path: "albums/public.jpg" }, { path: "albums/other.jpg" }])).toEqual(["albums/public.jpg"]);
  });
  it("rejects traversal and external paths", () => {
    for (const path of ["../private.jpg", "albums/../private.jpg", "/private.jpg", "https://example.com/private.jpg", "albums\\private.jpg"]) {
      expect(mediaPathsSchema.safeParse({ paths: [path] }).success).toBe(false);
    }
    expect(mediaPathsSchema.safeParse({ paths: ["albums/event/photo.jpg"] }).success).toBe(true);
  });
  it("limits each request to 100 paths", () => {
    expect(mediaPathsSchema.safeParse({ paths: Array(101).fill("albums/photo.jpg") }).success).toBe(false);
  });
});