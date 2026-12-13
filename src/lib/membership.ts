import { z } from "zod";

export const membershipQuestions = [
  { name: "introduction", label: "Your Brief Introduction", help: "Where are you from, what do you do, your hobbies other than golf.", max: 2000, multiline: true },
  { name: "joining_reason", label: "Why do you want to join BAGG?", help: "", max: 2000, multiline: true },
  { name: "handicap_details", label: "Do you have an official handicap?", help: "If yes, please provide your GHIN#. If no, what was your last score.", max: 500, multiline: false },
  { name: "play_frequency", label: "How often do you play golf?", help: "", max: 200, multiline: false },
  { name: "playing_duration", label: "How long have you been playing golf?", help: "", max: 200, multiline: false },
  { name: "other_club", label: "Are you a member of another club?", help: "If yes, please specify", max: 500, multiline: false },
  { name: "sponsor", label: "Name of your BAGG sponsor", help: "", max: 100, multiline: false },
] as const;

export const membershipSchema = z.object({
  first_name: z.string().trim().min(1, "Please enter your first name.").max(50),
  last_name: z.string().trim().min(1, "Please enter your last name.").max(50),
  name: z.string().trim().min(1, "Please enter your name.").max(100),
  email: z.string().trim().email("Please enter a valid email address.").max(255),
  phone: z.string().trim().min(1, "Please enter your phone number.").max(40).regex(/^[0-9+().\-\s]*$/, "Please enter a valid phone number."),
  introduction: z.string().trim().min(1, "Please provide a brief introduction.").max(2000),
  joining_reason: z.string().trim().min(1, "Please tell us why you want to join BAGG.").max(2000),
  handicap_details: z.string().trim().min(1, "Please provide your handicap or last score.").max(500),
  play_frequency: z.string().trim().min(1, "Please tell us how often you play.").max(200),
  playing_duration: z.string().trim().min(1, "Please tell us how long you have played.").max(200),
  other_club: z.string().trim().min(1, "Please answer the other club question.").max(500),
  sponsor: z.string().trim().min(1, "Please enter your BAGG sponsor.").max(100),
  city: z.string().trim().max(100),
  golf_background: z.string().trim().max(1000),
  message: z.string().trim().max(2000),
  trap: z.string().max(200),
});

export type MembershipInput = z.infer<typeof membershipSchema>;

export function membershipNotification(data: MembershipInput) {
  return {
    subject: "New BAGG membership request",
    replyTo: data.email,
    text: `Name: ${data.first_name} ${data.last_name}\nEmail: ${data.email}\nPhone: ${data.phone}\n\n${membershipQuestions.map((question) => `${question.label}\n${data[question.name]}`).join("\n\n")}`,
  };
}