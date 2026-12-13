import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ insert: vi.fn(), notify: vi.fn() }));
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: { from: () => ({ insert: mocks.insert }) } }));
vi.mock("@lovable.dev/email-js", () => ({ notifyOwner: mocks.notify }));
import { saveMembershipRequest } from "@/lib/membership.server";
const valid = { name: "New Golfer", email: "golfer@example.com", phone: "5550100200", first_name: "New", last_name: "Golfer", introduction: "From San Jose, engineer, hiking", joining_reason: "Friendly golf", handicap_details: "No handicap, last score 90", play_frequency: "Weekly", playing_duration: "Five years", other_club: "No", sponsor: "Mir Baqar", city: "", golf_background: "", message: "", trap: "" };
describe("membership request submission", () => {
  beforeEach(() => vi.clearAllMocks());
  it("saves before notifying and keeps a request when notification fails", async () => {
    mocks.insert.mockResolvedValue({ error: null });
    mocks.notify.mockResolvedValue({ sent: false });
    expect(await saveMembershipRequest(valid)).toEqual({ ok: true });
    expect(mocks.insert).toHaveBeenCalledWith(expect.objectContaining({ name: "New Golfer", email: "golfer@example.com" }));
    expect(mocks.notify).toHaveBeenCalledWith(expect.objectContaining({ replyTo: "golfer@example.com" }), expect.objectContaining({ idempotencyKey: expect.stringMatching(/^membership-request-/) }));
    expect(mocks.insert.mock.invocationCallOrder[0]).toBeLessThan(mocks.notify.mock.invocationCallOrder[0]!);
  });
  it("does not notify if saving fails", async () => {
    mocks.insert.mockResolvedValue({ error: { message: "Unavailable" } });
    expect(await saveMembershipRequest(valid)).toEqual({ ok: false });
    expect(mocks.notify).not.toHaveBeenCalled();
  });
  it("does not send notifications for a filled honeypot", async () => {
    expect(await saveMembershipRequest({ ...valid, trap: "bot" })).toEqual({ ok: true });
    expect(mocks.insert).not.toHaveBeenCalled();
    expect(mocks.notify).not.toHaveBeenCalled();
  });
});