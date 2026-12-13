import { describe, expect, it } from "vitest";

const base = import.meta.env["VITE_SUPABASE_URL"];
const key = import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"];
const headers = { apikey: key };

describe("Public access boundaries", () => {
  it("denies visitors access to private settings", async () => {
    const response = await fetch(`${base}/rest/v1/site_settings?select=contact_email`, { headers });
    expect(response.status).toBe(401);
  });

  it("serves designated public settings without private fields", async () => {
    const response = await fetch(`${base}/rest/v1/public_site_settings?select=*`, { headers });
    expect(response.status).toBe(200);
    const rows = await response.json() as Record<string, unknown>[];
    expect(rows.length).toBe(1);
    expect(rows[0]).toHaveProperty("bluegolf_standings_url");
    expect(rows[0]).not.toHaveProperty("public_contact_email");
  });

  it("rejects visitor uploads to the club media bucket", async () => {
    const response = await fetch(`${base}/storage/v1/object/club-media/security-test/denied.png`, {
      method: "POST", headers: { ...headers, "Content-Type": "image/png" }, body: new Uint8Array([137, 80, 78, 71]),
    });
    expect(response.ok).toBe(false);
    const body = await response.json() as { message?: string };
    expect(body.message).toMatch(/row.level security|unauthorized/i);
  });
});