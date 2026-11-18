import { ClientOnly, createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { lazy, Suspense, useState } from "react";
import { ArrowLeft, Clapperboard, Eye, Heart, Lightbulb, LightbulbOff, Move, X } from "lucide-react";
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
  isCoupleSeat,
  parseSeat,
  parseSeatList,
  seatGroup,
  seatLabels,
  seatTier,
  showtimeDetails,
  soldSeats,
} from "@/lib/cinema-data";
import { distanceToScreen, screenFov, viewQuality } from "@/lib/hall-geometry";
import { cn } from "@/lib/utils";

const CinemaScene = lazy(() => import("@/components/cinema/CinemaScene"));

/** Seat shown before the customer picks one. */
const SAMPLE_SEAT = "F9";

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
        { name: "description", content: d ? `Pick your seats for ${d.movie.title} at ${d.cinema.name} and see the screen from each one in 3D.` : "Showtime unavailable." },
        { property: "og:title", content: title },
        { property: "og:description", content: "Pick your seat and see the view from it in 3D." },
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
  const validSelected = selected.filter((s) => seatGroup(s).every((g) => !taken.has(g)));
  const total = bookingTotal(validSelected, d.hall.type);

  const [preview, setPreview] = useState<string | null>(null);
  const [lights, setLights] = useState<"up" | "dim" | "off">("dim");
  const viewSeat =
    preview && !taken.has(preview) ? preview : (validSelected[validSelected.length - 1] ?? null);
  const shownSeat = viewSeat ?? SAMPLE_SEAT;
  const parsed = parseSeat(shownSeat)!;

  const setSeats = (next: string[]) =>
    navigate({
      to: "/book/$showtimeId",
      params: { showtimeId: id },
      search: { seats: next.join(",") || undefined },
      replace: true,
      resetScroll: false,
    });

  const onSeat = (seat: string) => {
    // A couple sofa is two seats booked together; tapping either half picks the whole sofa.
    const group = seatGroup(seat);
    if (group.some((g) => taken.has(g))) return;
    if (validSelected.includes(seat)) {
      // First tap on a chosen seat shows its view; tapping it again while viewing removes it.
      if (!viewSeat || !group.includes(viewSeat)) {
        setPreview(seat);
        return;
      }
      const next = validSelected.filter((s) => !group.includes(s));
      setPreview(next[next.length - 1] ?? null);
      setSeats(next);
      return;
    }
    if (validSelected.length + group.length > MAX_SEATS_PER_BOOKING) {
      toast.error(`You can book up to ${MAX_SEATS_PER_BOOKING} seats at once.`);
      return;
    }
    setPreview(seat);
    setSeats([...validSelected, ...group]);
  };

  const removeSeats = (group: string[]) => {
    const next = validSelected.filter((s) => !group.includes(s));
    if (viewSeat && group.includes(viewSeat)) setPreview(next[next.length - 1] ?? null);
    setSeats(next);
  };

  const quality = viewQuality(parsed.rowIndex, parsed.num);
  const dist = distanceToScreen(parsed.rowIndex, parsed.num);
  const fov = screenFov(parsed.rowIndex);
  const mySeats = viewSeat ? Array.from(new Set([...validSelected, viewSeat])) : validSelected;

  return (
    <SiteLayout>
      <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
        <Link to="/movies/$movieId" params={{ movieId: d.movie.id }} className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-gold">
          <ArrowLeft className="h-4 w-4" /> {d.movie.title}
        </Link>
        <div className="mt-3">
          <h1 className="text-3xl font-semibold sm:text-4xl">Choose your seats</h1>
          <p className="mt-1 text-sm text-muted-foreground sm:text-base">
            {d.cinema.name} · {d.hall.name} ({d.hall.type}) ·{" "}
            {formatDay(d.day, { weekday: "short", month: "short", day: "numeric" })} · {formatTime(d.showtime.time)}
          </p>
        </div>

        <div className="mt-6 grid gap-6 pb-[max(44vh,240px)] xl:grid-cols-[minmax(0,1fr)_auto] xl:items-start xl:pb-0">
          {/* 3D view from the seat */}
          <div className="sticky top-[6.75rem] z-20 h-[44vh] min-h-[240px] overflow-hidden rounded-3xl border border-border bg-background shadow-2xl md:top-20 xl:h-[min(72vh,680px)]">
            <ClientOnly fallback={<SceneLoading />}>
              <Suspense fallback={<SceneLoading />}>
                <div className="absolute inset-0">
                  <CinemaScene
                    rowIndex={parsed.rowIndex}
                    seatNum={parsed.num}
                    screenImage={d.movie.still ?? d.movie.poster}
                    wideImage={Boolean(d.movie.still)}
                    taken={taken}
                    mySeats={mySeats}
                    lights={lights}
                  />
                </div>
              </Suspense>
            </ClientOnly>

            <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-3 bg-gradient-to-b from-background/85 to-transparent p-3 sm:p-4">
              <div>
                <p className="text-[10px] uppercase tracking-[0.3em] text-gold sm:text-xs">
                  {viewSeat ? "Your view from" : "Sample view · tap a seat"}
                </p>
                <p className="font-display text-2xl leading-tight sm:text-3xl">
                  Row {parsed.row} · Seat {parsed.num}
                </p>
              </div>
              <Button
                variant="glass"
                size="sm"
                className="pointer-events-auto"
                onClick={() => setLights((v) => (v === "dim" ? "up" : v === "up" ? "off" : "dim"))}
              >
                {lights === "dim" ? <Lightbulb /> : lights === "up" ? <Clapperboard /> : <LightbulbOff />}
                <span className="hidden sm:inline">
                  {lights === "dim" ? "House lights up" : lights === "up" ? "Lights off · movie mode" : "Dim the lights"}
                </span>
              </Button>
            </div>

            <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-2 bg-gradient-to-t from-background/90 to-transparent p-3 pt-10 sm:p-4 sm:pt-12">
              <div className="flex flex-wrap gap-2">
                <Fact label="View" value={quality.label} />
                <Fact label="To screen" value={`${dist.toFixed(1)} m`} />
                <Fact label="Screen fills" value={`${Math.round(fov)}°`} className="hidden sm:block" />
                <Fact
                  label={isCoupleSeat(shownSeat) ? "Couple sofa" : seatTier(parsed.row)}
                  value={formatKyat(bookingTotal(seatGroup(shownSeat), d.hall.type))}
                />
              </div>
              <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                <Move className="h-3.5 w-3.5" /> Drag to look around
              </p>
            </div>
          </div>

          {/* Seat map */}
          <div className="overflow-x-auto rounded-3xl border border-border bg-card/60 px-3 py-6 sm:px-4 sm:py-8">
            <p className="mb-3 text-center text-[11px] uppercase tracking-[0.4em] text-muted-foreground">Screen</p>
            <SeatMap taken={taken} selected={validSelected} highlight={viewSeat ?? undefined} onSeat={onSeat} />
            <p className="mt-6 text-center text-xs text-muted-foreground">
              <Eye className="mr-1 inline h-3.5 w-3.5 text-gold" />
              Tap a free seat to see the screen from it.
            </p>
            <div className="mx-auto mt-4 grid max-w-md grid-cols-1 gap-x-5 sm:grid-cols-2 gap-y-2 text-xs text-muted-foreground">
              <Legend cls="bg-seat-available" label={`Front A–B · ${formatKyat(TIER_PRICE.Front + HALL_SURCHARGE[d.hall.type])}`} />
              <Legend cls="bg-seat-available" label={`Standard C–G · ${formatKyat(TIER_PRICE.Standard + HALL_SURCHARGE[d.hall.type])}`} />
              <Legend cls="bg-velvet" label={`Premium H–I · ${formatKyat(TIER_PRICE.Premium + HALL_SURCHARGE[d.hall.type])}`} />
              <Legend
                cls="bg-seat-couple w-7"
                label={`Couple sofa J (for two) · ${formatKyat(2 * (TIER_PRICE.Couple + HALL_SURCHARGE[d.hall.type]))}`}
              />
              <Legend cls="bg-seat-selected" label="Your seats" />
              <Legend cls="bg-gold" label="Viewing now" />
              <Legend cls="bg-seat-taken" label="Taken" />
            </div>
          </div>
        </div>
      </section>

      <div className="sticky bottom-0 z-30 border-t border-border bg-background/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 sm:px-6">
          <div className="flex basis-full flex-wrap items-center gap-2 sm:flex-1 sm:basis-auto">
            {validSelected.length === 0 ? (
              <p className="text-sm text-muted-foreground">No seats yet — tap a seat to choose it.</p>
            ) : (
              seatLabels(validSelected).map((g) => (
                <span
                  key={g.label}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full border py-1 pl-3 pr-1 text-sm",
                    viewSeat && g.seats.includes(viewSeat) ? "border-gold bg-gold/10" : "border-gold/40",
                  )}
                >
                  {g.couple && <Heart className="h-3 w-3 fill-current text-gold" />}
                  {g.label}
                  <span className="text-xs text-muted-foreground">{formatKyat(bookingTotal(g.seats, d.hall.type))}</span>
                  <button
                    onClick={() => setPreview(g.seats[0])}
                    className="rounded-full p-1 text-gold hover:bg-gold/10"
                    aria-label={`View from ${g.label}`}
                  >
                    <Eye className="h-3.5 w-3.5" />
                  </button>
                  <button onClick={() => removeSeats(g.seats)} className="rounded-full p-1 text-muted-foreground hover:text-foreground" aria-label={`Remove ${g.label}`}>
                    <X className="h-3.5 w-3.5" />
                  </button>
                </span>
              ))
            )}
          </div>
          <div className="mr-auto sm:mr-0 sm:text-right">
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

function Fact({ label, value, className }: { label: string; value: string; className?: string }) {
  return (
    <div className={cn("rounded-lg border border-border/60 bg-background/60 px-2.5 py-1.5 backdrop-blur-md", className)}>
      <p className="text-[9px] uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="font-display text-base leading-tight text-gold sm:text-lg">{value}</p>
    </div>
  );
}

function Legend({ cls, label }: { cls: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span className={cn("h-3.5 w-3.5 shrink-0 rounded-t-md rounded-b-sm", cls)} />
      {label}
    </span>
  );
}

function SceneLoading() {
  return (
    <div className="absolute inset-0 grid place-items-center bg-background">
      <div className="text-center">
        <div className="mx-auto h-1 w-40 overflow-hidden rounded-full bg-muted">
          <div className="h-full w-1/2 animate-pulse bg-gold-gradient" />
        </div>
        <p className="mt-4 text-xs uppercase tracking-[0.3em] text-gold">Opening the hall doors…</p>
      </div>
    </div>
  );
}
