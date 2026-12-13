import { notifyOwner } from "@lovable.dev/email-js";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { membershipNotification, membershipSchema, type MembershipInput } from "./membership";

export async function saveMembershipRequest(input: MembershipInput) {
  const { trap, ...fields } = membershipSchema.parse(input);
  if (trap) return { ok: true };
  const id = crypto.randomUUID();
  const { error } = await supabaseAdmin.from("membership_requests").insert({ id, ...fields, name: `${fields.first_name} ${fields.last_name}` });
  if (error) return { ok: false };
  await notifyOwner(membershipNotification({ ...fields, trap }), {
    apiKey: process.env["LOVABLE_API_KEY"],
    idempotencyKey: `membership-request-${id}`,
  });
  return { ok: true };
}