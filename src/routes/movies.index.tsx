import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { MovieCard } from "@/components/site/MovieCard";
import { SiteLayout } from "@/components/site/SiteLayout";
import { CINEMAS, NOW_SHOWING, cinemasForMovie } from "@/lib/cinema-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/movies/")({
  head: () => ({
    meta: [
      { title: "Now Showing — Lumière Cinemas Yangon" },
      { name: "description", content: "All films currently showing across Lumière cinemas in Yangon. Filter by cinema and book your seat." },
      { property: "og:title", content: "Now Showing — Lumière Cinemas Yangon" },
      { property: "og:description", content: "All films currently showing across Lumière cinemas." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: NowShowing,
});

function NowShowing() {
  const [cinema, setCinema] = useState<string>("all");
  const movies =
    cinema === "all"
      ? NOW_SHOWING
      : NOW_SHOWING.filter((m) => cinemasForMovie(m.id).some((c) => c.id === cinema));
  return (
    <SiteLayout>
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <p className="text-xs uppercase tracking-[0.25em] text-gold">In cinemas now</p>
        <h1 className="mt-2 text-5xl font-semibold">Now Showing</h1>
        <div className="mt-8 flex flex-wrap gap-2">
          {[{ id: "all", name: "All cinemas" }, ...CINEMAS].map((c) => (
            <button
              key={c.id}
              onClick={() => setCinema(c.id)}
              className={cn(
                "rounded-full border px-4 py-2 text-sm transition-colors",
                cinema === c.id
                  ? "border-gold bg-gold text-accent-foreground"
                  : "border-border text-muted-foreground hover:border-gold/50 hover:text-foreground",
              )}
            >
              {c.name}
            </button>
          ))}
        </div>
        <div className="mt-10 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
          {movies.map((m, i) => (
            <MovieCard key={m.id} movie={m} eager={i < 4} />
          ))}
        </div>
      </section>
    </SiteLayout>
  );
}
