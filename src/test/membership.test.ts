import { describe, expect, it } from "vitest";
import { membershipNotification, membershipSchema } from "@/lib/membership";

const valid = { name: "New Golfer", email: "golfer@example.com", phone: "", city: "", golf_background: "", message: "", trap: "" };
describe("membership requests", () => {
  it("requires a name and valid reply email", () => {
    expect(membershipSchema.safeParse({ ...valid, name: " " }).success).toBe(false);
    expect(membershipSchema.safeParse({ ...valid, email: "invalid" }).success).toBe(false);
    expect(membershipSchema.safeParse(valid).success).toBe(true);
  });
  it("includes the request details and sets replies to the applicant", () => {
    const notification = membershipNotification({ ...valid, city: "San Jose", message: "Interested in joining" });
    expect(notification.replyTo).toBe("golfer@example.com");
    expect(notification.text).toContain("Name: New Golfer");
    expect(notification.text).toContain("City: San Jose");
    expect(notification.text).toContain("Interested in joining");
  });
  it("rejects oversized messages and malformed phone numbers", () => {
    expect(membershipSchema.safeParse({ ...valid, message: "a".repeat(2001) }).success).toBe(false);
    expect(membershipSchema.safeParse({ ...valid, phone: "not a phone" }).success).toBe(false);
  });
});