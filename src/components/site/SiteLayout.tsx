import { Link } from "@tanstack/react-router";
import { Film, Ticket } from "lucide-react";
import type { ReactNode } from "react";

const NAV = [
  { to: "/movies", label: "Now Showing" },
  { to: "/coming-soon", label: "Coming Soon" },
  { to: "/cinemas", label: "Cinemas" },
] as const;

export function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-gold-gradient text-accent-foreground">
              <Film className="h-4 w-4" />
            </span>
            <span className="font-display text-xl font-semibold tracking-tight">
              Lumière <span className="text-gold">Cinemas</span>
            </span>
          </Link>
          <nav className="ml-auto hidden items-center gap-1 md:flex">
            {NAV.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                className="rounded-full px-4 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
                activeProps={{ className: "text-gold" }}
              >
                {n.label}
              </Link>
            ))}
          </nav>
          <Link
            to="/tickets"
            className="ml-auto inline-flex items-center gap-2 rounded-full border border-gold/40 px-4 py-2 text-sm text-gold transition-colors hover:bg-gold hover:text-accent-foreground md:ml-2"
          >
            <Ticket className="h-4 w-4" /> My Tickets
          </Link>
        </div>
        <nav className="flex justify-center gap-1 border-t border-border/40 py-1 md:hidden">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className="rounded-full px-3 py-1.5 text-xs text-muted-foreground"
              activeProps={{ className: "text-gold" }}
            >
              {n.label}
            </Link>
          ))}
        </nav>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="border-t border-border/60 bg-card/40">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3">
          <div>
            <p className="font-display text-lg">
              Lumière <span className="text-gold">Cinemas</span>
            </p>
            <p className="mt-2 max-w-xs text-sm text-muted-foreground">
              Sit in your seat before you even arrive. Choose it, see the screen from it, and walk
              in with a QR ticket.
            </p>
          </div>
          <div className="text-sm text-muted-foreground">
            <p className="mb-2 font-semibold text-foreground">Explore</p>
            <ul className="space-y-1">
              {NAV.map((n) => (
                <li key={n.to}>
                  <Link to={n.to} className="hover:text-gold">
                    {n.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/tickets" className="hover:text-gold">
                  My Tickets
                </Link>
              </li>
            </ul>
          </div>
          <div className="text-sm text-muted-foreground">
            <p className="mb-2 font-semibold text-foreground">Yangon</p>
            <p>Open daily · 10:00 AM – midnight</p>
            <p className="mt-1">© {new Date().getFullYear()} Lumière Cinemas</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
