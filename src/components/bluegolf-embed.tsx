import { ExternalLink } from "lucide-react";

import { Button } from "@/components/ui/button";

/** Shows a BlueGolf page inside the site, always with a button that opens it directly. */
export function BlueGolfEmbed({
  url,
  title,
  embed,
  description,
  highlight = false,
}: {
  url: string;
  title: string;
  embed: boolean;
  description?: string;
  /** Dark green card that stands apart from the white content cards. */
  highlight?: boolean;
}) {
  return (
    <section
      className={
        highlight
          ? "overflow-hidden rounded-2xl border border-fairway bg-fairway text-fairway-foreground shadow-card"
          : "overflow-hidden rounded-2xl border border-border bg-card shadow-card"
      }
    >
      <div
        className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-4 sm:px-6 ${embed ? (highlight ? "border-b border-fairway-foreground/15" : "border-b border-border") : ""}`}
      >
        <div className="min-w-0">
          <h2 className="truncate text-xl font-semibold">{title}</h2>
          <p className={highlight ? "mt-0.5 text-sm text-fairway-foreground/75" : "mt-0.5 text-sm text-muted-foreground"}>
            {description ?? "Live from BlueGolf, always up to date."}
          </p>
        </div>
        <Button asChild className="shrink-0 bg-gold text-gold-foreground hover:bg-gold/90">
          <a href={url} target="_blank" rel="noreferrer">
            Open in BlueGolf
            <ExternalLink aria-hidden="true" />
          </a>
        </Button>
      </div>
      {embed ? (
        <>
          <iframe
            src={url}
            title={title}
            loading="lazy"
            className="block h-[75vh] min-h-[480px] w-full bg-background"
          />
          <p
            className={
              highlight
                ? "border-t border-fairway-foreground/15 px-4 py-3 text-xs text-fairway-foreground/75 sm:px-6"
                : "border-t border-border px-4 py-3 text-xs text-muted-foreground sm:px-6"
            }
          >
            Nothing showing above? Use “Open in BlueGolf” to see it in a new tab.
          </p>
        </>
      ) : null}
    </section>
  );
}
