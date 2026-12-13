import { createServerFn } from "@tanstack/react-start";
import { membershipSchema } from "./membership";

// Public submission only. Private requests are never returned to visitors.
export const submitMembershipRequest = createServerFn({ method: "POST" })
  .inputValidator(membershipSchema)
  .handler(async ({ data }) => {
    const { saveMembershipRequest } = await import("./membership.server");
    return saveMembershipRequest(data);
  });