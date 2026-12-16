import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ rpc: vi.fn(), sign: vi.fn() }));
vi.mock("@supabase/supabase-js", () => ({ createClient: () => ({ rpc: mocks.rpc }) }));
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: { storage: { from: () => ({ createSignedUrls: mocks.sign }) } } }));

import { PUBLIC_LINK_SECONDS, unusedUploads, uploadedFilePaths } from "@/lib/media-access";
import { signPublishedPaths } from "@/lib/media.server";

describe("Public media signer", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv("SUPABASE_URL", "https://example.test");
    vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "test-public-key");
  });
  afterEach(() => vi.unstubAllEnvs());

  it("never passes private or unrequested paths to privileged signing", async () => {
    mocks.rpc.mockResolvedValue({ data: [{ path: "albums/public.jpg" }, { path: "albums/other.jpg" }], error: null });
    mocks.sign.mockResolvedValue({ data: [{ path: "albums/public.jpg", signedUrl: "https://example.test/signed" }], error: null });
    await signPublishedPaths(["albums/public.jpg", "covers/private.jpg"]);
    expect(mocks.sign).toHaveBeenCalledWith(["albums/public.jpg"], 3600);
  });

  it("keeps visitor photo links to one hour", () => {
    expect(PUBLIC_LINK_SECONDS).toBe(3600);
  });

  it("deletes a replaced photo's file unless something else still uses it", () => {
    expect(unusedUploads(["honors/old.jpg", "albums/cover.jpg", "https://example.test/x.jpg", null], ["albums/cover.jpg", null])).toEqual(["honors/old.jpg"]);
  });

  it("deletes only uploaded files with removed content, never outside links", () => {
    expect(uploadedFilePaths(["albums/a.jpg", "albums/a.jpg", "/__l5e/x.jpg", "https://youtu.be/abc", "", null])).toEqual(["albums/a.jpg"]);
  });

  it("never signs when publication cannot be verified", async () => {
    mocks.rpc.mockResolvedValue({ data: null, error: { message: "Lookup failed" } });
    await expect(signPublishedPaths(["covers/private.jpg"])).rejects.toThrow("Club media is unavailable.");
    expect(mocks.sign).not.toHaveBeenCalled();
  });

  it("returns no links for unpublished uploads", async () => {
    mocks.rpc.mockResolvedValue({ data: [], error: null });
    expect(await signPublishedPaths(["covers/private.jpg"])).toEqual([]);
    expect(mocks.sign).not.toHaveBeenCalled();
  });
});