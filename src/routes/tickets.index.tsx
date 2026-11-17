import { createFileRoute, Link } from "@tanstack/react-router";
import { QrCode, Ticket } from "lucide-react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { Button } from "@/components/ui/button";
import { useBookings } from "@/lib/bookings";
import { formatDay, formatKyat, formatTime, showtimeDetails } from "@/lib/cinema-data";

export const Route = createFileRoute("/tickets/")({
  head: () => ({
    meta: [
      { title: "My Tickets | Lumière Cinemas" },
      { name: "description", content: "Your Lumière cinema tickets with QR codes to show at the door." },
      { property: "og:title", content: "My Tickets | Lumière Cinemas" },
      { property: "og:description", content: "Your QR tickets, ready to scan at the cinema." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Tickets,
});

function Tickets() {
  const bookings = useBookings();
  return (
    <SiteLayout>
      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <h1 className="text-4xl font-semibold">My Tickets</h1>
        <p className="mt-2 text-muted-foreground">Tickets bought on this device. Show the QR code at the cinema entrance.</p>

        {bookings === null ? (
          <p className="mt-10 text-sm text-muted-foreground">Loading your tickets…</p>
        ) : bookings.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-border bg-card/60 p-12 text-center">
            <Ticket className="mx-auto h-10 w-10 text-gold" />
            <p className="mt-4 text-lg">No tickets yet.</p>
            <Button asChild variant="gold" className="mt-6">
              <Link to="/movies">Find a film</Link>
            </Button>
          </div>
        ) : (
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {bookings.map((b) => {
              const d = showtimeDetails(b.showtimeId);
              if (!d) return null;
              return (
                <Link
                  key={b.id}
                  to="/tickets/$code"
                  params={{ code: b.code }}
                  className="group flex overflow-hidden rounded-2xl border border-border bg-card/60 transition-colors hover:border-gold/60"
                >
                  <img src={d.movie.poster} alt="" className="w-24 shrink-0 object-cover" />
                  <div className="flex flex-1 flex-col gap-1 p-4">
                    <p className="font-display text-xl">{d.movie.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatDay(d.day, { weekday: "short", month: "short", day: "numeric" })} · {formatTime(d.showtime.time)}
                    </p>
                    <p className="text-xs text-muted-foreground">{d.cinema.name} · {d.hall.name}</p>
                    <p className="mt-auto flex items-center justify-between pt-2 text-sm">
                      <span>Seats {b.seats.join(", ")}</span>
                      <span className="text-gold">{formatKyat(b.total)}</span>
                    </p>
                  </div>
                  <span className="grid w-14 place-items-center border-l border-dashed border-border text-gold group-hover:bg-gold/10">
                    <QrCode className="h-6 w-6" />
                  </span>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </SiteLayout>
  );
}
