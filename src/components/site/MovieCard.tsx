import { Link } from "@tanstack/react-router";
import { Clock, Star } from "lucide-react";
import { formatDay, releaseDate, type Movie } from "@/lib/cinema-data";

export function MovieCard({ movie, eager = false }: { movie: Movie; eager?: boolean }) {
  const release = releaseDate(movie);
  return (
    <Link
      to="/movies/$movieId"
      params={{ movieId: movie.id }}
      className="group block"
    >
      <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-muted shadow-poster">
        <img
          src={movie.poster}
          alt={`${movie.title} poster`}
          width={768}
          height={1152}
          loading={eager ? "eager" : "lazy"}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-fade-up opacity-90" />
        <div className="absolute left-3 top-3 flex gap-2">
          <span className="rounded-full bg-background/70 px-2.5 py-1 text-[11px] font-semibold backdrop-blur">
            {movie.rating}
          </span>
          {movie.score && (
            <span className="inline-flex items-center gap-1 rounded-full bg-background/70 px-2.5 py-1 text-[11px] font-semibold text-gold backdrop-blur">
              <Star className="h-3 w-3 fill-current" /> {movie.score}
            </span>
          )}
        </div>
        {release && (
          <span className="absolute right-3 top-3 rounded-full bg-gold-gradient px-2.5 py-1 text-[11px] font-bold text-accent-foreground">
            {formatDay(release, { month: "short", day: "numeric" })}
          </span>
        )}
        <div className="absolute inset-x-0 bottom-0 p-4">
          <h3 className="font-display text-xl leading-tight">{movie.title}</h3>
          <p className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
            <span>{movie.genres.join(" · ")}</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {Math.floor(movie.durationMin / 60)}h {movie.durationMin % 60}m
            </span>
          </p>
        </div>
      </div>
    </Link>
  );
}
