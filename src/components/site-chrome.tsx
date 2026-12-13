import { Link } from "@tanstack/react-router";
import { BookOpen, CalendarDays, Home, Images, Settings2, Trophy, Users } from "lucide-react";

import logo from "@/assets/bagg-logo.jpg.asset.json";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";

const NAV = [
  { to: "/", label: "Home", short: "Home", icon: Home },
  { to: "/tournaments", label: "Tournaments", short: "Events", icon: CalendarDays },
  { to: "/standings", label: "Standings", short: "Standings", icon: Trophy },
  { to: "/members", label: "Members", short: "Members", icon: Users },
  { to: "/gallery", label: "Photos & Videos", short: "Photos", icon: Images },
  { to: "/guidelines", label: "Club Guidelines", short: "Guidelines", icon: BookOpen },
] as const;

export function SiteHeader() {
  const auth = useAuth();
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4">
        <Link to="/" className="flex min-w-0 items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-full bg-card ring-1 ring-border">
            <img src={logo.url} alt="" className="size-10 object-contain" width={40} height={40} />
          </span>
          <span className="min-w-0 leading-tight">
            <span className="block truncate font-display text-lg font-semibold text-foreground">BAGG</span>
            <span className="block truncate text-xs text-muted-foreground">Bay Area Golf Group</span>
          </span>
        </Link>
        <nav aria-label="Main" className="ml-auto hidden items-center gap-1 md:flex">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeOptions={{ exact: item.to === "/" }}
              className="rounded-full px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground data-[status=active]:bg-secondary data-[status=active]:text-foreground"
            >
              {item.label}
            </Link>
          ))}
          <Link
            to="/about"
            className="rounded-full px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground data-[status=active]:bg-secondary data-[status=active]:text-foreground"
          >
            About
          </Link>
        </nav>
        <div className="ml-auto flex items-center gap-2 md:ml-2">
          <Link
            to="/about"
            className="rounded-full px-3 py-2 text-sm font-medium text-muted-foreground md:hidden"
          >
            About
          </Link>
          {auth.isOrganizer ? (
            <Button asChild size="sm">
              <Link to="/admin">
                <Settings2 aria-hidden="true" />
                Manage site
              </Link>
            </Button>
          ) : null}
          {auth.isSignedIn ? (
            <Button variant="ghost" size="sm" className="hidden sm:inline-flex" onClick={() => void auth.signOut()}>
              Sign out
            </Button>
          ) : null}
        </div>
      </div>
    </header>
  );
}

export function MobileTabBar() {
  return (
    <nav
      aria-label="Quick links"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
    >
      <ul className="grid grid-cols-6">
        {NAV.map((item) => (
          <li key={item.to}>
            <Link
              to={item.to}
              activeOptions={{ exact: item.to === "/" }}
              className="flex h-16 flex-col items-center justify-center gap-1 text-[10px] font-medium text-muted-foreground data-[status=active]:text-primary"
            >
              <item.icon className="size-5" aria-hidden="true" />
              {item.short}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function SiteFooter() {
  const auth = useAuth();
  return (
    <footer className="mt-20 bg-fairway text-fairway-foreground">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-[minmax(0,1fr)_auto]">
        <div className="min-w-0">
          <p className="font-display text-2xl font-semibold">Bay Area Golf Group</p>
          <p className="mt-2 max-w-md text-sm text-fairway-foreground/75">
            An amateur golf club in the San Francisco Bay Area and a registered NCGA club, playing
            tournaments together throughout the year.
          </p>
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm sm:flex-col sm:gap-y-2">
          <Link to="/tournaments" className="hover:text-gold">Tournaments</Link>
          <Link to="/standings" className="hover:text-gold">Standings</Link>
          <Link to="/members" className="hover:text-gold">Members</Link>
          <Link to="/gallery" className="hover:text-gold">Photos & Videos</Link>
          <Link to="/guidelines" className="hover:text-gold">Club Guidelines</Link>
          <Link to="/about" className="hover:text-gold">About BAGG</Link>
          {auth.isSignedIn ? (
            <button type="button" className="text-left hover:text-gold" onClick={() => void auth.signOut()}>
              Sign out
            </button>
          ) : (
            <Link to="/auth" className="text-fairway-foreground/70 hover:text-gold">Member sign in</Link>
          )}
        </div>
      </div>
    </footer>
  );
}

export function PageIntro({ eyebrow, title, children }: { eyebrow: string; title: string; children?: React.ReactNode }) {
  return (
    <div className="bg-fairway text-fairway-foreground">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">{eyebrow}</p>
        <h1 className="mt-2 text-3xl font-semibold sm:text-5xl">{title}</h1>
        {children ? <p className="mt-3 max-w-2xl text-base text-fairway-foreground/80">{children}</p> : null}
      </div>
    </div>
  );
}
