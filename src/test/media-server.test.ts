import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ rpc: vi.fn(), sign: vi.fn() }));
vi.mock("@supabase/supabase-js", () => ({ createClient: () => ({ rpc: mocks.rpc }) }));
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: { storage: { from: () => ({ createSignedUrls: mocks.sign }) } } }));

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
    expect(mocks.sign).toHaveBeenCalledWith(["albums/public.jpg"], 86400);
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