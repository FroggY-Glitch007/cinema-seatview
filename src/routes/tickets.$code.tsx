import { createFileRoute, Link } from "@tanstack/react-router";
import { QRCodeSVG } from "qrcode.react";
import { ArrowLeft, CalendarDays, MapPin, Ticket } from "lucide-react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { ticketPayload, useBookings } from "@/lib/bookings";
import { formatDay, formatKyat, formatTime, showtimeDetails } from "@/lib/cinema-data";

export const Route = createFileRoute("/tickets/$code")({
  head: () => ({
    meta: [
      { title: "Your QR ticket | Lumière Cinemas" },
      { name: "description", content: "Show this QR code at the Lumière cinema entrance to get in." },
      { property: "og:title", content: "Your QR ticket | Lumière Cinemas" },
      { property: "og:description", content: "Scan at the door to enter the hall." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: TicketPage,
});

function TicketPage() {
  const { code } = Route.useParams();
  const bookings = useBookings();
  const booking = bookings?.find((b) => b.code === code);
  const d = booking ? showtimeDetails(booking.showtimeId) : null;

  return (
    <SiteLayout>
      <section className="mx-auto max-w-md px-4 py-10 sm:px-6">
        <Link to="/tickets" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-gold">
          <ArrowLeft className="h-4 w-4" /> My Tickets
        </Link>

        {bookings === null ? (
          <p className="mt-10 text-sm text-muted-foreground">Loading ticket…</p>
        ) : !booking || !d ? (
          <div className="mt-10 rounded-3xl border border-border bg-card/60 p-10 text-center">
            <Ticket className="mx-auto h-10 w-10 text-gold" />
            <p className="mt-4">We couldn't find this ticket on this device.</p>
          </div>
        ) : (
          <div className="mt-6 overflow-hidden rounded-3xl border border-gold/40 bg-card shadow-glow">
            <div className="relative h-40">
              <img src={d.movie.still ?? d.movie.poster} alt={d.movie.title} className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-card to-transparent" />
              <p className="absolute bottom-3 left-5 font-display text-3xl">{d.movie.title}</p>
            </div>
            <div className="space-y-3 px-6 pt-4 text-sm">
              <p className="flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-gold" />
                {formatDay(d.day, { weekday: "long", month: "long", day: "numeric" })} · {formatTime(d.showtime.time)}
              </p>
              <p className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-gold" />
                {d.cinema.name} · {d.hall.name} ({d.hall.type})
              </p>
              <div className="grid grid-cols-3 gap-3 pt-2">
                <Info label="Seats" value={booking.seats.join(", ")} />
                <Info label="Paid" value={formatKyat(booking.total)} />
                <Info label="Via" value={booking.paymentMethod} />
              </div>
            </div>
            <div className="relative my-6 border-t border-dashed border-border">
              <span className="absolute -left-3 -top-3 h-6 w-6 rounded-full bg-background" />
              <span className="absolute -right-3 -top-3 h-6 w-6 rounded-full bg-background" />
            </div>
            <div className="flex flex-col items-center px-6 pb-8">
              <div className="overflow-hidden rounded-2xl">
                <QRCodeSVG value={ticketPayload(booking)} size={220} marginSize={3} bgColor="#ffffff" fgColor="#000000" level="M" />
              </div>
              <p className="mt-4 font-mono text-lg tracking-[0.2em] text-gold">{booking.code}</p>
              <p className="mt-1 text-center text-xs text-muted-foreground">
                Show this QR code at the entrance. Booked for {booking.name}.
              </p>
            </div>
          </div>
        )}
      </section>
    </SiteLayout>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="font-semibold">{value}</p>
    </div>
  );
}
