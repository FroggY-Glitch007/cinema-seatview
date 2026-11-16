import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Eye, X } from "lucide-react";
import { toast } from "sonner";
import { SeatMap } from "@/components/booking/SeatMap";
import { SiteLayout } from "@/components/site/SiteLayout";
import { Button } from "@/components/ui/button";
import { bookedSeatsFor, useBookings } from "@/lib/bookings";
import {
  MAX_SEATS_PER_BOOKING,
  TIER_PRICE,
  HALL_SURCHARGE,
  bookingTotal,
  formatDay,
  formatKyat,
  formatTime,
  parseSeatList,
  seatPrice,
  showtimeDetails,
  soldSeats,
} from "@/lib/cinema-data";

type Search = { seats?: string };

export const Route = createFileRoute("/book/$showtimeId")({
  validateSearch: (s: Record<string, unknown>): Search => ({
    seats: typeof s.seats === "string" && s.seats ? s.seats : undefined,
  }),
  loader: ({ params }) => {
    if (!showtimeDetails(params.showtimeId)) throw notFound();
    return { id: params.showtimeId };
  },
  head: ({ loaderData }) => {
    const d = loaderData ? showtimeDetails(loaderData.id) : null;
    const title = d ? `Choose seats — ${d.movie.title} | Lumière` : "Showtime unavailable | Lumière";
    return {
      meta: [
        { title },
        { name: "description", content: d ? `Pick your seats for ${d.movie.title} at ${d.cinema.name} and see the screen from each one.` : "Showtime unavailable." },
        { property: "og:title", content: title },
        { property: "og:description", content: "Pick your seat and preview the view in 3D." },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
        { name: "robots", content: "noindex" },
      ],
    };
  },
  notFoundComponent: () => (
    <SiteLayout>
      <div className="py-24 text-center">
        <h1 className="text-4xl">Showtime unavailable</h1>
        <Link to="/movies" className="mt-6 inline-block text-gold">Back to films →</Link>
      </div>
    </SiteLayout>
  ),
  component: BookSeats,
});

function BookSeats() {
  const { id } = Route.useLoaderData();
  const { seats } = Route.useSearch();
  const navigate = useNavigate();
  const bookings = useBookings();
  const d = showtimeDetails(id)!;
  const selected = parseSeatList(seats);
  const taken = new Set([...soldSeats(id), ...bookedSeatsFor(bookings, id)]);
  const validSelected = selected.filter((s) => !taken.has(s));
  const total = bookingTotal(validSelected, d.hall.type);

  const onSeat = (seat: string) => {
    if (validSelected.includes(seat)) {
      const next = validSelected.filter((s) => s !== seat);
      navigate({ to: "/book/$showtimeId", params: { showtimeId: id }, search: { seats: next.join(",") || undefined }, replace: true, resetScroll: false });
      return;
    }
    if (validSelected.length >= MAX_SEATS_PER_BOOKING) {
      toast.error(`You can book up to ${MAX_SEATS_PER_BOOKING} seats at once.`);
      return;
    }
    navigate({
      to: "/book/$showtimeId/view",
      params: { showtimeId: id },
      search: { seat, seats: validSelected.join(",") || undefined },
    });
  };

  return (
    <SiteLayout>
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <Link to="/movies/$movieId" params={{ movieId: d.movie.id }} className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-gold">
          <ArrowLeft className="h-4 w-4" /> {d.movie.title}
        </Link>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-4xl font-semibold">Choose your seats</h1>
            <p className="mt-2 text-muted-foreground">
              {d.cinema.name} · {d.hall.name} ({d.hall.type}) ·{" "}
              {formatDay(d.day, { weekday: "short", month: "short", day: "numeric" })} · {formatTime(d.showtime.time)}
            </p>
          </div>
          <p className="max-w-sm rounded-xl border border-gold/30 bg-gold/5 px-4 py-3 text-sm">
            <Eye className="mr-1.5 inline h-4 w-4 text-gold" />
            Tap any free seat to <span className="text-gold">sit in it</span> and see the screen from there.
          </p>
        </div>

        <div className="mt-10 overflow-x-auto rounded-3xl border border-border bg-card/60 px-4 py-10">
          <p className="mb-3 text-center text-[11px] uppercase tracking-[0.4em] text-muted-foreground">Screen</p>
          <SeatMap taken={taken} selected={validSelected} onSeat={onSeat} />
          <div className="mt-10 flex flex-wrap justify-center gap-5 text-xs text-muted-foreground">
            <Legend cls="bg-seat-available" label={`Front A–B · ${formatKyat(TIER_PRICE.Front + HALL_SURCHARGE[d.hall.type])}`} />
            <Legend cls="bg-seat-available" label={`Standard C–G · ${formatKyat(TIER_PRICE.Standard + HALL_SURCHARGE[d.hall.type])}`} />
            <Legend cls="bg-velvet" label={`Premium H–J · ${formatKyat(TIER_PRICE.Premium + HALL_SURCHARGE[d.hall.type])}`} />
            <Legend cls="bg-seat-selected" label="Your seats" />
            <Legend cls="bg-seat-taken" label="Taken" />
          </div>
        </div>
      </section>

      <div className="sticky bottom-0 z-30 border-t border-border bg-background/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-4 px-4 py-4 sm:px-6">
          <div className="flex flex-1 flex-wrap items-center gap-2">
            {validSelected.length === 0 ? (
              <p className="text-sm text-muted-foreground">No seats yet — tap a seat to sit in it.</p>
            ) : (
              validSelected.map((s) => (
                <span key={s} className="inline-flex items-center gap-1 rounded-full border border-gold/40 py-1 pl-3 pr-1 text-sm">
                  {s}
                  <span className="text-xs text-muted-foreground">{formatKyat(seatPrice(s, d.hall.type))}</span>
                  <Link
                    to="/book/$showtimeId/view"
                    params={{ showtimeId: id }}
                    search={{ seat: s, seats: validSelected.join(",") }}
                    className="rounded-full p-1 text-gold hover:bg-gold/10"
                    aria-label={`View from ${s}`}
                  >
                    <Eye className="h-3.5 w-3.5" />
                  </Link>
                  <button onClick={() => onSeat(s)} className="rounded-full p-1 text-muted-foreground hover:text-foreground" aria-label={`Remove ${s}`}>
                    <X className="h-3.5 w-3.5" />
                  </button>
                </span>
              ))
            )}
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Total</p>
            <p className="font-display text-2xl text-gold">{formatKyat(total)}</p>
          </div>
          <Button
            variant="gold"
            size="lg"
            disabled={validSelected.length === 0}
            onClick={() => navigate({ to: "/checkout/$showtimeId", params: { showtimeId: id }, search: { seats: validSelected.join(",") } })}
          >
            Continue to payment
          </Button>
        </div>
      </div>
    </SiteLayout>
  );
}

function Legend({ cls, label }: { cls: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span className={`h-3.5 w-3.5 rounded-t-md rounded-b-sm ${cls}`} />
      {label}
    </span>
  );
}
