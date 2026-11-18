import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NOW_SHOWING } from "@/lib/cinema-data";

const INTERVAL = 6000;

export function HeroSlideshow() {
  const slides = NOW_SHOWING;
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const t = setTimeout(() => setIndex((i) => (i + 1) % slides.length), INTERVAL);
    return () => clearTimeout(t);
  }, [index, slides.length]);

  return (
    <section className="relative isolate h-[calc(100svh-6.5rem)] sm:h-[calc(100svh-4rem)] min-h-[520px] overflow-hidden" aria-roledescription="carousel" aria-label="Now showing">
      {slides.map((m, i) => (
        <div
          key={m.id}
          aria-hidden={i !== index}
          className={`absolute inset-0 transition-opacity duration-1000 ${i === index ? "opacity-100" : "pointer-events-none opacity-0"}`}
        >
          <img
            src={m.still ?? m.poster}
            alt=""
            className={`absolute inset-0 -z-10 h-full w-full object-cover transition-transform duration-[7000ms] ease-out ${i === index ? "scale-110" : "scale-100"}`}
          />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-background/90 via-background/30 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 -z-10 h-1/3 bg-gradient-to-t from-background to-transparent" />
          <div className="mx-auto flex h-full max-w-7xl flex-col justify-center px-4 sm:px-6">
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-gold">Now showing</p>
            <h2 className="mt-4 max-w-4xl text-5xl font-semibold uppercase leading-[0.95] sm:text-7xl lg:text-8xl">{m.title}</h2>
            <p className="mt-5 font-display text-2xl italic text-gold">{m.genres.join(" ")}</p>
            <p className="mt-4 max-w-xl text-base text-muted-foreground sm:text-lg">{m.tagline}</p>
            <div className="mt-8">
              <Button asChild variant="gold" size="xl" tabIndex={i === index ? 0 : -1}>
                <Link to="/movies/$movieId" params={{ movieId: m.id }} className="uppercase tracking-[0.2em]">
                  See showtimes
                </Link>
              </Button>
            </div>
          </div>
        </div>
      ))}

      <div className="absolute bottom-8 left-0 right-0 mx-auto flex max-w-7xl gap-2 px-4 sm:px-6">
        {slides.map((m, i) => (
          <button
            key={m.id}
            type="button"
            aria-label={`Show ${m.title}`}
            onClick={() => setIndex(i)}
            className={`h-3 py-[5px] bg-clip-content transition-all ${i === index ? "w-14 bg-gold" : "w-8 bg-muted-foreground/50 hover:bg-foreground"}`}
          />
        ))}
      </div>

      <a
        href="#choose-seat"
        aria-label="Scroll down"
        className="absolute bottom-6 right-6 grid h-12 w-12 place-items-center rounded-full bg-gold text-background shadow-lg transition-transform hover:scale-105"
      >
        <ArrowDown className="h-5 w-5" />
      </a>
    </section>
  );
}
