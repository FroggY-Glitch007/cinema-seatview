import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteLayout } from "@/components/site/SiteLayout";
import { comingSoon, formatDay, releaseDate } from "@/lib/cinema-data";

export const Route = createFileRoute("/coming-soon")({
  head: () => ({
    meta: [
      { title: "Coming Soon — Films Opening in the Next Two Weeks | Lumière" },
      { name: "description", content: "Films opening at Lumière Cinemas in the next 14 days. Book early and pick the best seats first." },
      { property: "og:title", content: "Coming Soon — Lumière Cinemas" },
      { property: "og:description", content: "Films opening at Lumière Cinemas in the next two weeks." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ComingSoon,
});

function ComingSoon() {
  const movies = comingSoon();
  return (
    <SiteLayout>
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <p className="text-xs uppercase tracking-[0.25em] text-gold">Next two weeks</p>
        <h1 className="mt-2 text-5xl font-semibold">Coming Soon</h1>
        <p className="mt-3 max-w-xl text-muted-foreground">
          Advance booking is open — grab the best seats before opening night.
        </p>
        <ol className="relative mt-12 space-y-10 border-l border-gold/30 pl-8">
          {movies.map((m) => {
            const d = releaseDate(m)!;
            return (
              <li key={m.id} className="relative">
                <span className="absolute -left-[41px] top-2 h-4 w-4 rounded-full border-2 border-gold bg-background" />
                <div className="grid gap-6 rounded-2xl border border-border bg-card p-5 sm:grid-cols-[160px_1fr]">
                  <img
                    src={m.poster}
                    alt={`${m.title} poster`}
                    width={768}
                    height={1152}
                    loading="lazy"
                    className="aspect-[2/3] w-full rounded-lg object-cover shadow-poster sm:w-40"
                  />
                  <div className="flex flex-col">
                    <p className="inline-flex items-center gap-2 text-sm text-gold">
                      <CalendarDays className="h-4 w-4" />
                      Opens {formatDay(d, { weekday: "long", month: "long", day: "numeric" })} · in{" "}
                      {m.releaseInDays} days
                    </p>
                    <h2 className="mt-2 text-3xl font-semibold">{m.title}</h2>
                    <p className="mt-1 italic text-muted-foreground">{m.tagline}</p>
                    <p className="mt-3 max-w-2xl text-sm text-muted-foreground">{m.synopsis}</p>
                    <p className="mt-3 text-xs text-muted-foreground">
                      {m.rating} · {m.genres.join(" · ")} · {m.durationMin} min
                    </p>
                    <div className="mt-auto pt-5">
                      <Button asChild variant="gold">
                        <Link to="/movies/$movieId" params={{ movieId: m.id }}>
                          Book in advance
                        </Link>
                      </Button>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </section>
    </SiteLayout>
  );
}
