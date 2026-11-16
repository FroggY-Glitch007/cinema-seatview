import { createFileRoute, Link } from "@tanstack/react-router";
import { MapPin } from "lucide-react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { CINEMAS, moviesAtCinema } from "@/lib/cinema-data";

export const Route = createFileRoute("/cinemas")({
  head: () => ({
    meta: [
      { title: "Our Cinemas in Yangon — Lumière Cinemas" },
      { name: "description", content: "Find a Lumière cinema near you in Yangon and see which films are showing at each location." },
      { property: "og:title", content: "Our Cinemas — Lumière Cinemas Yangon" },
      { property: "og:description", content: "Locations, halls and what's showing at each Lumière cinema." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Cinemas,
});

function Cinemas() {
  return (
    <SiteLayout>
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <p className="text-xs uppercase tracking-[0.25em] text-gold">Yangon</p>
        <h1 className="mt-2 text-5xl font-semibold">Our Cinemas</h1>
        <div className="mt-10 space-y-8">
          {CINEMAS.map((c) => (
            <article id={c.id} key={c.id} className="scroll-mt-24 rounded-2xl border border-border bg-card p-6 sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="text-3xl font-semibold">{c.name}</h2>
                  <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                    <MapPin className="h-4 w-4 text-gold" /> {c.address}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {c.halls.map((h) => (
                    <span key={h.name} className="rounded-full border border-gold/30 px-3 py-1 text-xs">
                      {h.name} · <span className="text-gold">{h.type}</span>
                    </span>
                  ))}
                </div>
              </div>
              <p className="mt-6 text-sm font-semibold">Showing here</p>
              <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-8">
                {moviesAtCinema(c.id).map((m) => (
                  <Link key={m.id} to="/movies/$movieId" params={{ movieId: m.id }} className="group">
                    <img
                      src={m.poster}
                      alt={m.title}
                      width={768}
                      height={1152}
                      loading="lazy"
                      className="aspect-[2/3] w-full rounded-lg object-cover transition-transform group-hover:-translate-y-1"
                    />
                    <p className="mt-1.5 line-clamp-1 text-xs text-muted-foreground group-hover:text-gold">
                      {m.title}
                      {m.status === "soon" && " · soon"}
                    </p>
                  </Link>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>
    </SiteLayout>
  );
}
