import { Flag } from "lucide-react";

import { courseLogo } from "@/lib/courses";
import { cn } from "@/lib/utils";

/** A course's logo on a white tile; a flag stands in for courses without one. */
export function CourseLogo({ course, className }: { course: string; className?: string }) {
  const url = courseLogo(course);
  return (
    <span
      data-testid="course-logo"
      className={cn(
        "flex h-14 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-white p-1.5",
        className,
      )}
    >
      {url ? (
        <img src={url} alt={`${course} logo`} loading="lazy" width={160} height={112} className="size-full object-contain" />
      ) : (
        <Flag className="size-5 text-muted-foreground" aria-hidden="true" />
      )}
    </span>
  );
}
