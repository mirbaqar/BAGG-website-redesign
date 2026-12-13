import { z } from "zod";

export const membershipSchema = z.object({
  name: z.string().trim().min(1, "Please enter your name.").max(100),
  email: z.string().trim().email("Please enter a valid email address.").max(255),
  phone: z.string().trim().max(40).regex(/^[0-9+().\-\s]*$/, "Please enter a valid phone number."),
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
    text: `Name: ${data.name}\nEmail: ${data.email}\nPhone: ${data.phone || "Not provided"}\nCity: ${data.city || "Not provided"}\n\nGolf background:\n${data.golf_background || "Not provided"}\n\nMessage:\n${data.message || "Not provided"}`,
  };
}