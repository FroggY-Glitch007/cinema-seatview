import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Clock, Globe, MapPin, Star } from "lucide-react";
import { SiteLayout } from "@/components/site/SiteLayout";
import {
  bookableDays,
  cinemasForMovie,
  dateKey,
  formatDay,
  formatTime,
  getMovie,
  isShowtimePast,
  releaseDate,
  showtimesFor,
} from "@/lib/cinema-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/movies/$movieId")({
  loader: ({ params }) => {
    const movie = getMovie(params.movieId);
    if (!movie) throw notFound();
    return { movieId: movie.id };
  },
  head: ({ loaderData }) => {
    const movie = loaderData ? getMovie(loaderData.movieId) : undefined;
    const title = movie ? `${movie.title} — Showtimes & Tickets | Lumière` : "Film not found | Lumière";
    const desc = movie ? `${movie.tagline} ${movie.synopsis}` : "This film isn't showing.";
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:type", content: "video.movie" },
        { name: "twitter:card", content: "summary_large_image" },
        ...(movie ? [] : [{ name: "robots", content: "noindex" }]),
      ],
    };
  },
  notFoundComponent: () => (
    <SiteLayout>
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <h1 className="text-4xl">Film not found</h1>
        <Link to="/movies" className="mt-6 inline-block text-gold">
          See what's showing →
        </Link>
      </div>
    </SiteLayout>
  ),
  component: MoviePage,
});

function MoviePage() {
  const { movieId } = Route.useLoaderData();
  const movie = getMovie(movieId)!;
  const days = bookableDays(movie);
  const [day, setDay] = useState(dateKey(days[0]));
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  const activeDay = days.find((d) => dateKey(d) === day) ?? days[0];
  const release = releaseDate(movie);

  return (
    <SiteLayout>
      <section className="relative isolate overflow-hidden">
        <img
          src={movie.poster}
          alt=""
          aria-hidden
          className="absolute inset-0 -z-10 h-full w-full scale-110 object-cover opacity-40 blur-2xl"
        />
        <div className="absolute inset-0 -z-10 bg-fade-up" />
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[300px_1fr]">
          <img
            src={movie.poster}
            alt={`${movie.title} poster`}
            width={768}
            height={1152}
            className="w-full max-w-[300px] rounded-2xl shadow-poster"
          />
          <div className="self-end">
            <div className="flex flex-wrap gap-2 text-xs">
              {movie.genres.map((g) => (
                <span key={g} className="rounded-full border border-gold/40 px-3 py-1 text-gold">
                  {g}
                </span>
              ))}
              <span className="rounded-full bg-secondary px-3 py-1">{movie.rating}</span>
            </div>
            <h1 className="mt-4 text-5xl font-semibold sm:text-6xl">{movie.title}</h1>
            <p className="mt-2 text-lg italic text-muted-foreground">{movie.tagline}</p>
            <div className="mt-5 flex flex-wrap gap-5 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-gold" /> {movie.durationMin} min
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Globe className="h-4 w-4 text-gold" /> {movie.language}
              </span>
              {movie.score && (
                <span className="inline-flex items-center gap-1.5">
                  <Star className="h-4 w-4 fill-current text-gold" /> {movie.score}/10
                </span>
              )}
            </div>
            <p className="mt-5 max-w-2xl leading-relaxed">{movie.synopsis}</p>
            <p className="mt-4 text-sm text-muted-foreground">
              <span className="text-foreground">Director:</span> {movie.director} ·{" "}
              <span className="text-foreground">Cast:</span> {movie.cast.join(", ")}
            </p>
            {release && (
              <p className="mt-4 inline-block rounded-full bg-gold-gradient px-4 py-1.5 text-sm font-semibold text-accent-foreground">
                Opens {formatDay(release, { weekday: "long", month: "long", day: "numeric" })}
              </p>
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6">
        <h2 className="text-3xl font-semibold">Showtimes</h2>
        <div className="mt-5 flex gap-2 overflow-x-auto pb-2">
          {days.map((d) => {
            const k = dateKey(d);
            return (
              <button
                key={k}
                onClick={() => setDay(k)}
                className={cn(
                  "flex min-w-16 flex-col items-center rounded-xl border px-3 py-2 transition-colors",
                  k === day
                    ? "border-gold bg-gold text-accent-foreground"
                    : "border-border hover:border-gold/50",
                )}
              >
                <span className="text-[11px] uppercase tracking-wider opacity-80">
                  {formatDay(d, { weekday: "short" })}
                </span>
                <span className="font-display text-xl">{formatDay(d, { day: "numeric" })}</span>
                <span className="text-[11px] opacity-80">{formatDay(d, { month: "short" })}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-8 space-y-4">
          {cinemasForMovie(movie.id).map((c) => {
            const times = showtimesFor(movie.id, c.id, activeDay);
            return (
              <div key={c.id} className="rounded-2xl border border-border bg-card p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-display text-xl">{c.name}</p>
                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <MapPin className="h-3.5 w-3.5 text-gold" /> {c.address}
                  </p>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {times.map((s) => {
                    const past = hydrated && isShowtimePast(s);
                    const hall = c.halls[s.hallIndex];
                    return past ? (
                      <span
                        key={s.id}
                        className="rounded-lg border border-border px-4 py-2 text-sm text-muted-foreground line-through opacity-50"
                      >
                        {formatTime(s.time)}
                      </span>
                    ) : (
                      <Link
                        key={s.id}
                        to="/book/$showtimeId"
                        params={{ showtimeId: s.id }}
                        search={{ seats: undefined }}
                        className="group rounded-lg border border-gold/30 px-4 py-2 transition-colors hover:border-gold hover:bg-gold hover:text-accent-foreground"
                      >
                        <span className="block text-sm font-semibold">{formatTime(s.time)}</span>
                        <span className="block text-[11px] text-muted-foreground group-hover:text-accent-foreground/80">
                          {hall.name} · {hall.type}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </SiteLayout>
  );
}
