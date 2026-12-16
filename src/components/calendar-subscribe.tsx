import { useEffect, useState } from "react";
import { CalendarDays, Check, Copy } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const FEED_PATH = "/api/public/calendar/tournaments.ics";
const PRODUCTION_ORIGIN = "https://bagg.rocks";

export function CalendarSubscribe() {
  const [origin, setOrigin] = useState(PRODUCTION_ORIGIN);
  const [copied, setCopied] = useState(false);

  useEffect(() => setOrigin(window.location.origin), []);

  const calendarUrl = `${origin}${FEED_PATH}`;
  const webcalUrl = `webcal://${origin.replace(/^https?:\/\//, "")}${FEED_PATH}`;

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(calendarUrl);
      setCopied(true);
      toast.success("Calendar link copied");
    } catch {
      toast.error("Copy was not available. Select the calendar link and copy it manually.");
    }
  }

  return (
    <Dialog onOpenChange={() => setCopied(false)}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="shrink-0">
          <CalendarDays aria-hidden="true" />
          Sync with my Calendar
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Subscribe to the BAGG calendar</DialogTitle>
          <DialogDescription>
            Add the full public schedule to your calendar once. New events and changes appear
            automatically when your calendar app refreshes.
          </DialogDescription>
        </DialogHeader>

        <Button asChild className="w-full sm:w-auto">
          <a href={webcalUrl}>
            <CalendarDays aria-hidden="true" />
            Open calendar subscription
          </a>
        </Button>

        <div className="grid gap-2">
          <Label htmlFor="calendar-feed-url">Calendar link</Label>
          <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
            <Input
              id="calendar-feed-url"
              readOnly
              value={calendarUrl}
              onFocus={(event) => event.currentTarget.select()}
              className="min-w-0 text-xs"
            />
            <Button type="button" variant="outline" onClick={copyLink}>
              {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
              {copied ? "Copied" : "Copy link"}
            </Button>
          </div>
        </div>

        <div className="space-y-3 rounded-xl border border-border bg-muted/40 p-4 text-sm">
          <h3 className="font-semibold">Add it to your calendar app</h3>
          <div>
            <p className="font-medium">Apple Calendar on iPhone, iPad or Mac</p>
            <p className="mt-0.5 text-muted-foreground">
              Choose “Open calendar subscription” above, then confirm in Calendar.
            </p>
          </div>
          <div>
            <p className="font-medium">Google Calendar on a computer</p>
            <p className="mt-0.5 text-muted-foreground">
              Copy the link. Next to “Other calendars”, choose + → From URL, paste it and add the
              calendar.
            </p>
          </div>
          <div>
            <p className="font-medium">Outlook</p>
            <p className="mt-0.5 text-muted-foreground">
              Copy the link, then choose Add calendar → Subscribe from web and paste it.
            </p>
          </div>
        </div>

        <p className="text-xs leading-relaxed text-muted-foreground">
          Includes BAGG tournaments, club events and listed non-BAGG events. Tentative dates are
          labelled. Your calendar app decides when to check for updates, so changes can take a few
          hours or up to a day to appear.
        </p>
      </DialogContent>
    </Dialog>
  );
}
