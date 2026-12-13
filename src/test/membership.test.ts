import { describe, expect, it } from "vitest";
import { membershipNotification, membershipQuestions, membershipSchema } from "@/lib/membership";

const valid = { name: "New Golfer", email: "golfer@example.com", phone: "5550100200", first_name: "New", last_name: "Golfer", introduction: "From San Jose, engineer, hiking", joining_reason: "Friendly golf", handicap_details: "No handicap, last score 90", play_frequency: "Weekly", playing_duration: "Five years", other_club: "No", sponsor: "Mir Baqar", city: "", golf_background: "", message: "", trap: "" };
describe("membership requests", () => {
  it("requires a name and valid reply email", () => {
    expect(membershipSchema.safeParse({ ...valid, name: " " }).success).toBe(false);
    expect(membershipSchema.safeParse({ ...valid, email: "invalid" }).success).toBe(false);
    expect(membershipSchema.safeParse(valid).success).toBe(true);
  });
  it("includes the request details and sets replies to the applicant", () => {
    const notification = membershipNotification({ ...valid, introduction: "From San Jose", joining_reason: "Interested in joining" });
    expect(notification.replyTo).toBe("golfer@example.com");
    expect(notification.text).toContain("Name: New Golfer");
    expect(notification.text).toContain("From San Jose");
    expect(notification.text).toContain("Interested in joining");
  });
  it("requires every original membership question and includes every answer in the notification", () => {
    for (const question of membershipQuestions) {
      expect(membershipSchema.safeParse({ ...valid, [question.name]: " " }).success).toBe(false);
      expect(membershipNotification(valid).text).toContain(valid[question.name]);
    }
    expect(membershipSchema.safeParse({ ...valid, first_name: "" }).success).toBe(false);
    expect(membershipSchema.safeParse({ ...valid, last_name: "" }).success).toBe(false);
    expect(membershipSchema.safeParse({ ...valid, phone: "" }).success).toBe(false);
  });
  it("rejects oversized messages and malformed phone numbers", () => {
    expect(membershipSchema.safeParse({ ...valid, message: "a".repeat(2001) }).success).toBe(false);
    expect(membershipSchema.safeParse({ ...valid, phone: "not a phone" }).success).toBe(false);
  });
});