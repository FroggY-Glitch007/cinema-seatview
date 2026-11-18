import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Armchair, CalendarClock, MapPin, QrCode, Sparkles } from "lucide-react";
import hero from "@/assets/cinema-hero.jpg";
import { Button } from "@/components/ui/button";
import { MovieCard } from "@/components/site/MovieCard";
import { SiteLayout } from "@/components/site/SiteLayout";
import { HeroSlideshow } from "@/components/site/HeroSlideshow";
import { CINEMAS, NOW_SHOWING, comingSoon, moviesAtCinema } from "@/lib/cinema-data";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Lumière Cinemas Yangon — Now Showing & Seat-View Booking" },
      {
        name: "description",
        content:
          "Browse films now showing and opening in the next two weeks, pick your seat, see the screen from it in 3D and pay online for a QR ticket.",
      },
      { property: "og:title", content: "Lumière Cinemas Yangon — Now Showing & Seat-View Booking" },
      {
        property: "og:description",
        content: "Pick your seat, feel the view from it, pay online and walk in with a QR ticket.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

function Home() {
  const soon = comingSoon();
  return (
    <SiteLayout>
      <HeroSlideshow />

      {/* Choose your seat */}
      <section id="choose-seat" className="scroll-mt-24 relative isolate overflow-hidden grain">
        <img
          src={hero}
          alt="Inside a Lumière cinema hall with glowing wall lamps and stair lights"
          width={1920}
          height={1088}
          className="absolute inset-0 -z-10 h-full w-full object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-fade-up" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-background via-background/60 to-transparent" />
        <div className="mx-auto flex min-h-[70vh] max-w-7xl flex-col justify-end px-4 py-20 sm:px-6">
          <p className="animate-fade-up inline-flex w-fit items-center gap-2 rounded-full border border-gold/40 bg-background/50 px-4 py-1.5 text-xs uppercase tracking-[0.25em] text-gold backdrop-blur">
            <Sparkles className="h-3.5 w-3.5" /> Sit before you arrive
          </p>
          <h1 className="mt-6 max-w-3xl text-5xl font-semibold leading-[1.02] sm:text-7xl [animation-delay:120ms]">
            Choose your seat. <span className="text-gold-gradient italic">See your screen.</span>
          </h1>
          <p className="animate-fade-up mt-5 max-w-xl text-lg text-muted-foreground [animation-delay:240ms]">
            Tap any seat and see the screen exactly as you would from it — right from your browser. Then
            book it, pay online and show your QR ticket at the door.
          </p>
          <div className="animate-fade-up mt-8 flex flex-wrap gap-3 [animation-delay:360ms]">
            <Button asChild variant="gold" size="xl">
              <Link to="/movies">
                Book tickets <ArrowRight />
              </Link>
            </Button>
            <Button asChild variant="glass" size="xl">
              <Link to="/coming-soon">Coming soon</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="border-y border-border/60 bg-card/40">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-10 sm:grid-cols-3 sm:px-6">
          {[
            { icon: CalendarClock, t: "Pick a showtime", d: "At any of our three Yangon cinemas." },
            { icon: Armchair, t: "Sit in your seat", d: "Tap a seat and instantly see the screen from it." },
            { icon: QrCode, t: "Pay & get a QR ticket", d: "Scan it at the door — no printing needed." },
          ].map(({ icon: Icon, t, d }) => (
            <div key={t} className="flex items-start gap-4">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-gold/40 text-gold">
                <Icon className="h-5 w-5" />
              </span>
              <div>
                <p className="font-semibold">{t}</p>
                <p className="text-sm text-muted-foreground">{d}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Now showing */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <SectionHead eyebrow="In cinemas now" title="Now Showing" to="/movies" />
        <div className="mt-8 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
          {NOW_SHOWING.map((m, i) => (
            <MovieCard key={m.id} movie={m} eager={i < 2} />
          ))}
        </div>
      </section>

      {/* Coming soon */}
      <section className="relative overflow-hidden bg-velvet-deep/40 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionHead eyebrow="Opening in the next two weeks" title="Coming Soon" to="/coming-soon" />
          <div className="mt-8 grid grid-cols-2 gap-5 lg:grid-cols-4">
            {soon.map((m) => (
              <MovieCard key={m.id} movie={m} />
            ))}
          </div>
        </div>
      </section>

      {/* Cinemas */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <SectionHead eyebrow="Find us" title="Our Cinemas" to="/cinemas" />
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {CINEMAS.map((c) => (
            <Link
              key={c.id}
              to="/cinemas"
              hash={c.id}
              className="group rounded-2xl border border-border bg-card p-6 transition-colors hover:border-gold/50"
            >
              <p className="font-display text-2xl">{c.name}</p>
              <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                <MapPin className="h-4 w-4 text-gold" /> {c.address}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {c.features.map((f) => (
                  <span key={f} className="rounded-full bg-secondary px-3 py-1 text-xs">
                    {f}
                  </span>
                ))}
              </div>
              <p className="mt-5 text-sm text-gold">
                {moviesAtCinema(c.id).length} films showing →
              </p>
            </Link>
          ))}
        </div>
      </section>
    </SiteLayout>
  );
}

function SectionHead({
  eyebrow,
  title,
  to,
}: {
  eyebrow: string;
  title: string;
  to: "/movies" | "/coming-soon" | "/cinemas";
}) {
  return (
    <div className="flex items-end justify-between gap-4">
      <div>
        <p className="text-xs uppercase tracking-[0.25em] text-gold">{eyebrow}</p>
        <h2 className="mt-2 text-4xl font-semibold">{title}</h2>
      </div>
      <Link to={to} className="text-sm text-muted-foreground hover:text-gold">
        View all →
      </Link>
    </div>
  );
}
