import { createFileRoute, redirect } from "@tanstack/react-router";

/** Club News became Club Guidelines; old links keep working. */
export const Route = createFileRoute("/news")({
  beforeLoad: () => {
    throw redirect({ to: "/guidelines", statusCode: 301 });
  },
});
