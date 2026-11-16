import { ClientOnly, createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { lazy, Suspense, useCallback, useMemo, useState } from "react";
import { ArrowLeft, Armchair, Eye, Lightbulb, LightbulbOff, Move, RotateCcw, SkipForward } from "lucide-react";
import { SeatMap } from "@/components/booking/SeatMap";
import { Button } from "@/components/ui/button";
import { bookedSeatsFor, useBookings } from "@/lib/bookings";
import {
  MAX_SEATS_PER_BOOKING,
  formatDay,
  formatKyat,
  formatTime,
  parseSeat,
  parseSeatList,
  seatPrice,
  seatTier,
  showtimeDetails,
  soldSeats,
} from "@/lib/cinema-data";
import { distanceToScreen, screenFov, viewQuality } from "@/lib/hall-geometry";

const CinemaScene = lazy(() => import("@/components/cinema/CinemaScene"));

type Search = { seat: string; seats?: string };

export const Route = createFileRoute("/book/$showtimeId_/view")({
  validateSearch: (s: Record<string, unknown>): Search => ({
    seat: typeof s.seat === "string" ? s.seat : "",
    seats: typeof s.seats === "string" && s.seats ? s.seats : undefined,
  }),
  loader: ({ params }) => {
    if (!showtimeDetails(params.showtimeId)) throw notFound();
    return { id: params.showtimeId };
  },
  head: ({ loaderData }) => {
    const d = loaderData ? showtimeDetails(loaderData.id) : null;
    const title = d ? `Your view from the seat — ${d.movie.title} | Lumière` : "Seat view | Lumière";
    return {
      meta: [
        { title },
        { name: "description", content: "Walk into the hall, sit in your chosen seat and see exactly how the screen looks from there." },
        { property: "og:title", content: title },
        { property: "og:description", content: "Sit in your seat before you book it." },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
        { name: "robots", content: "noindex" },
      ],
    };
  },
  notFoundComponent: () => (
    <div className="grid min-h-screen place-items-center">
      <Link to="/movies" className="text-gold">Showtime unavailable — back to films →</Link>
    </div>
  ),
  component: SeatView,
});

function SeatView() {
  const { id } = Route.useLoaderData();
  const { seat, seats } = Route.useSearch();
  const navigate = useNavigate();
  const bookings = useBookings();
  const d = showtimeDetails(id)!;
  const parsed = parseSeat(seat);
  const selectedKey = seats ?? "";
  const selected = useMemo(() => parseSeatList(selectedKey), [selectedKey]);
  const bookedKey = bookings ? [...bookedSeatsFor(bookings, id)].join(",") : "";
  const taken = useMemo(
    () => new Set([...soldSeats(id), ...bookedKey.split(",").filter(Boolean)]),
    [id, bookedKey],
  );
  const mySeats = useMemo(() => Array.from(new Set([...selected, seat])), [selected, seat]);

  const [dimmed, setDimmed] = useState(false);
  const [arrived, setArrived] = useState(false);
  const [replayKey, setReplayKey] = useState(0);
  const [skipKey, setSkipKey] = useState(0);

  const onArrived = useCallback(() => {
    setArrived(true);
    window.setTimeout(() => setDimmed(true), 900);
  }, []);

  if (!parsed) {
    return (
      <div className="grid min-h-screen place-items-center p-6 text-center">
        <div>
          <p className="text-xl">That seat doesn't exist.</p>
          <Link to="/book/$showtimeId" params={{ showtimeId: id }} search={{ seats }} className="mt-4 inline-block text-gold">
            Back to the seat map →
          </Link>
        </div>
      </div>
    );
  }

  const isTaken = taken.has(seat);
  const alreadyMine = selected.includes(seat);
  const quality = viewQuality(parsed.rowIndex, parsed.num);
  const dist = distanceToScreen(parsed.rowIndex, parsed.num);
  const fov = screenFov(parsed.rowIndex);

  const takeSeat = () => {
    const next = alreadyMine ? selected : [...selected, seat].slice(0, MAX_SEATS_PER_BOOKING);
    navigate({ to: "/book/$showtimeId", params: { showtimeId: id }, search: { seats: next.join(",") } });
  };

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-background">
      <ClientOnly fallback={<Loading />}>
        <Suspense fallback={<Loading />}>
          <div className="absolute inset-0">
            <CinemaScene
              rowIndex={parsed.rowIndex}
              seatNum={parsed.num}
              screenImage={d.movie.still ?? d.movie.poster}
              wideImage={Boolean(d.movie.still)}
              taken={taken}
              mySeats={mySeats}
              dimmed={dimmed}
              replayKey={replayKey}
              skipKey={skipKey}
              onArrived={onArrived}
            />
          </div>
        </Suspense>
      </ClientOnly>

      {/* Top bar */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-4 bg-gradient-to-b from-background/90 to-transparent p-4 sm:p-6">
        <div className="pointer-events-auto">
          <Link
            to="/book/$showtimeId"
            params={{ showtimeId: id }}
            search={{ seats }}
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-gold"
          >
            <ArrowLeft className="h-4 w-4" /> Seat map
          </Link>
          <p className="mt-3 text-xs uppercase tracking-[0.3em] text-gold">You are sitting in</p>
          <p className="font-display text-4xl sm:text-5xl">
            Row {parsed.row} · Seat {parsed.num}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {d.movie.title} · {d.cinema.name} · {d.hall.name} ·{" "}
            {formatDay(d.day, { weekday: "short", month: "short", day: "numeric" })} {formatTime(d.showtime.time)}
          </p>
        </div>
        <div className="pointer-events-auto hidden rounded-2xl border border-border/70 bg-background/60 p-3 backdrop-blur-md md:block">
          <SeatMap taken={taken} selected={selected} highlight={seat} compact />
        </div>
      </div>

      {/* Seat facts */}
      <div
        className={`pointer-events-none absolute left-4 top-1/2 hidden -translate-y-1/2 space-y-3 transition-opacity duration-700 sm:left-6 lg:block ${arrived ? "opacity-100" : "opacity-0"}`}
      >
        <Fact label="View" value={quality.label} sub={`${quality.score}/100`} />
        <Fact label="Distance to screen" value={`${dist.toFixed(1)} m`} />
        <Fact label="Screen fills" value={`${Math.round(fov)}°`} sub="of your view" />
        <Fact label={`${seatTier(parsed.row)} seat`} value={formatKyat(seatPrice(seat, d.hall.type))} />
      </div>

      {!arrived && (
        <p className="pointer-events-none absolute inset-x-0 top-1/2 text-center text-sm tracking-[0.3em] text-gold/80 uppercase animate-flicker">
          Walking to your seat…
        </p>
      )}

      {/* Bottom controls */}
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-background via-background/80 to-transparent p-4 pt-16 sm:p-6 sm:pt-20">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-center gap-2 sm:gap-3">
          {isTaken ? (
            <p className="rounded-full bg-destructive/20 px-4 py-2 text-sm">This seat has just been taken — pick another one.</p>
          ) : (
            <Button variant="gold" size="xl" onClick={takeSeat}>
              <Armchair /> {alreadyMine ? "Keep this seat" : `Take seat ${seat}`}
            </Button>
          )}
          <Button asChild variant="glass" size="lg">
            <Link to="/book/$showtimeId" params={{ showtimeId: id }} search={{ seats }}>
              <Eye /> Try another seat
            </Link>
          </Button>
          {!arrived ? (
            <Button variant="glass" size="lg" onClick={() => setSkipKey((k) => k + 1)}>
              <SkipForward /> Skip to seat
            </Button>
          ) : (
            <Button
              variant="glass"
              size="lg"
              onClick={() => {
                setArrived(false);
                setDimmed(false);
                setReplayKey((k) => k + 1);
              }}
            >
              <RotateCcw /> Walk in again
            </Button>
          )}
          <Button variant="glass" size="lg" onClick={() => setDimmed((v) => !v)}>
            {dimmed ? <Lightbulb /> : <LightbulbOff />} {dimmed ? "House lights up" : "Dim the lights"}
          </Button>
        </div>
        <p className="mt-3 flex items-center justify-center gap-2 text-xs text-muted-foreground">
          <Move className="h-3.5 w-3.5" /> Drag to look around
        </p>
      </div>
    </div>
  );
}

function Fact({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="w-48 rounded-xl border border-border/60 bg-background/55 px-4 py-3 backdrop-blur-md">
      <p className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="font-display text-2xl text-gold">{value}</p>
      {sub && <p className="text-[11px] text-muted-foreground">{sub}</p>}
    </div>
  );
}

function Loading() {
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
