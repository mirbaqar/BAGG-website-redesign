import { useState } from "react";

import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/dates";
import type { Post } from "@/lib/queries";

export function AnnouncementCard({ post }: { post: Post }) {
  const [expanded, setExpanded] = useState(false);
  const expandable = post.body.length > 240 || post.body.includes("\n\n");
  const bodyId = `announcement-${post.id}`;

  return (
    <li className="min-w-0 p-5">
      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
        {formatDate(post.published_on, { month: "long", day: "numeric", year: "numeric" })}
        {post.pinned ? " · Pinned" : ""}
      </p>
      <h3 className="mt-1 text-lg font-semibold">{post.title}</h3>
      <div id={bodyId} className={`mt-2 whitespace-pre-line break-words text-sm leading-relaxed text-foreground/80 ${expanded ? "" : "line-clamp-3"}`}>
        {post.body}
      </div>
      {expandable ? (
        <Button
          variant="link"
          className="mt-2 h-auto px-0 py-1"
          aria-expanded={expanded}
          aria-controls={bodyId}
          onClick={() => setExpanded((value) => !value)}
        >
          {expanded ? "Show less" : "Read more"}
          <span className="sr-only">: {post.title}</span>
        </Button>
      ) : null}
    </li>
  );
}