import { describe, expect, it } from "vitest";

const base = import.meta.env["VITE_SUPABASE_URL"];
const key = import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"];
const headers = { apikey: key };

describe("Public access boundaries", () => {
  it("keeps membership requests private from visitors", async () => {
    const response = await fetch(`${base}/rest/v1/membership_requests?select=*`, { headers });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual([]);
  });
  it("denies visitors direct access to standings records", async () => {
    const response = await fetch(`${base}/rest/v1/poy_standings?select=player_name,points&limit=1`, { headers });
    expect(response.status).toBe(401);
  });

  it("keeps public standings readable through the explicit projection", async () => {
    const response = await fetch(`${base}/rest/v1/public_poy_standings?select=player_name,points&limit=1`, { headers });
    expect(response.status).toBe(200);
    const rows = await response.json() as Record<string, unknown>[];
    expect(rows.length).toBe(1);
    expect(rows[0]).toHaveProperty("points");
  });

  it("rejects visitor changes to standings", async () => {
    const response = await fetch(`${base}/rest/v1/poy_standings`, {
      method: "POST", headers: { ...headers, "Content-Type": "application/json" },
      body: JSON.stringify({ season: 2026, player_key: "security-test-denied", player_name: "Denied" }),
    });
    expect(response.status).toBe(401);
  });
  it("lets visitors read the club guidelines but not change them", async () => {
    const read = await fetch(`${base}/rest/v1/guidelines?select=title&limit=1`, { headers });
    expect(read.status).toBe(200);
    expect((await read.json() as unknown[]).length).toBe(1);
    const write = await fetch(`${base}/rest/v1/guidelines`, {
      method: "POST", headers: { ...headers, "Content-Type": "application/json" },
      body: JSON.stringify({ document: "handbook", title: "Denied" }),
    });
    expect(write.status).toBe(401);
  });

  it("lets visitors read past results but not change them", async () => {
    const read = await fetch(`${base}/rest/v1/past_results?select=name&limit=1`, { headers });
    expect(read.status).toBe(200);
    expect((await read.json() as unknown[]).length).toBe(1);
    const write = await fetch(`${base}/rest/v1/past_results`, {
      method: "POST", headers: { ...headers, "Content-Type": "application/json" },
      body: JSON.stringify({ season: 1999, name: "Denied" }),
    });
    expect(write.status).toBe(401);
  });

  it("hides member contact details from visitors", async () => {
    const response = await fetch(`${base}/rest/v1/members?select=email,mobile,handicap_id`, { headers });
    expect(response.status).toBe(401);
  });

  it("lists member names for visitors without contact details", async () => {
    const response = await fetch(`${base}/rest/v1/public_members?select=*&limit=1`, { headers });
    expect(response.status).toBe(200);
    const rows = await response.json() as Record<string, unknown>[];
    expect(rows.length).toBe(1);
    expect(rows[0]).toHaveProperty("last_name");
    expect(rows[0]).toHaveProperty("photo");
    for (const hidden of ["email", "mobile", "handicap_id"]) expect(rows[0]).not.toHaveProperty(hidden);
  });

  it("denies visitors access to full award records", async () => {
    const response = await fetch(`${base}/rest/v1/honors?select=*`, { headers });
    expect(response.status).toBe(401);
  });

  it("keeps public season awards readable without internal metadata", async () => {
    const response = await fetch(`${base}/rest/v1/public_honors?select=*`, { headers });
    expect(response.status).toBe(200);
    const rows = await response.json() as Record<string, unknown>[];
    expect(rows.length).toBeGreaterThan(0);
    expect(rows[0]).toHaveProperty("winner_name");
    expect(rows[0]).not.toHaveProperty("created_at");
  });

  it("never authorizes an unreferenced file path", async () => {
    const response = await fetch(`${base}/rest/v1/rpc/published_media_paths`, {
      method: "POST", headers: { ...headers, "Content-Type": "application/json" },
      body: JSON.stringify({ requested_paths: ["security-test/not-published.jpg"] }),
    });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual([]);
  });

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