import { createServerFn } from "@tanstack/react-start";

import { mediaPathsSchema } from "./media-access";

// Intentionally public: the handler permits only paths from published content.
export const signPublishedMedia = createServerFn({ method: "POST" })
  .inputValidator(mediaPathsSchema)
  .handler(async ({ data }) => {
    const { signPublishedPaths } = await import("./media.server");
    return signPublishedPaths(data.paths);
  });