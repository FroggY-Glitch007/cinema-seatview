import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { ArrowLeft, CreditCard, Loader2, Lock, Smartphone } from "lucide-react";
import { toast } from "sonner";
import { SiteLayout } from "@/components/site/SiteLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { bookedSeatsFor, generateBookingCode, saveBooking, useBookings } from "@/lib/bookings";
import {
  bookingTotal,
  formatDay,
  formatKyat,
  formatTime,
  parseSeatList,
  seatGroup,
  seatLabels,
  showtimeDetails,
  soldSeats,
} from "@/lib/cinema-data";
import { cn } from "@/lib/utils";

type Search = { seats?: string };

const METHODS = [
  { id: "KBZPay", label: "KBZPay", icon: Smartphone },
  { id: "WavePay", label: "WavePay", icon: Smartphone },
  { id: "AYA Pay", label: "AYA Pay", icon: Smartphone },
  { id: "Card", label: "Visa / Mastercard", icon: CreditCard },
] as const;

export const Route = createFileRoute("/checkout/$showtimeId")({
  validateSearch: (s: Record<string, unknown>): Search => ({
    seats: typeof s.seats === "string" && s.seats ? s.seats : undefined,
  }),
  loader: ({ params }) => {
    if (!showtimeDetails(params.showtimeId)) throw notFound();
    return { id: params.showtimeId };
  },
  head: ({ loaderData }) => {
    const d = loaderData ? showtimeDetails(loaderData.id) : null;
    const title = d ? `Checkout — ${d.movie.title} | Lumière` : "Checkout | Lumière";
    return {
      meta: [
        { title },
        { name: "description", content: "Pay for your Lumière cinema tickets and get a QR ticket instantly." },
        { property: "og:title", content: title },
        { property: "og:description", content: "Pay online and get your QR ticket." },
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
  component: Checkout,
});

function Checkout() {
  const { id } = Route.useLoaderData();
  const { seats } = Route.useSearch();
  const navigate = useNavigate();
  const bookings = useBookings();
  const d = showtimeDetails(id)!;
  const taken = new Set([...soldSeats(id), ...bookedSeatsFor(bookings, id)]);
  // Once paid, our own booking marks these seats as taken — keep showing them.
  const [paidSeats, setPaidSeats] = useState<string[] | null>(null);
  const chosen = paidSeats ?? parseSeatList(seats).filter((s) => seatGroup(s).every((g) => !taken.has(g)));
  const total = bookingTotal(chosen, d.hall.type);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [method, setMethod] = useState<string>(METHODS[0].id);
  const [paying, setPaying] = useState(false);

  const onPay = async (e: FormEvent) => {
    e.preventDefault();
    if (chosen.length === 0) return;
    if (!name.trim() || !/^\S+@\S+\.\S+$/.test(email) || phone.replace(/\D/g, "").length < 7) {
      toast.error("Please enter your name, a valid email and phone number.");
      return;
    }
    setPaying(true);
    await new Promise((r) => setTimeout(r, 1400));
    const code = generateBookingCode();
    setPaidSeats(chosen);
    saveBooking({
      id: crypto.randomUUID(),
      code,
      showtimeId: id,
      seats: chosen,
      total,
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      paymentMethod: method,
      createdAt: new Date().toISOString(),
    });
    toast.success("Payment received — enjoy the film!");
    navigate({ to: "/tickets/$code", params: { code } });
  };

  return (
    <SiteLayout>
      <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <Link
          to="/book/$showtimeId"
          params={{ showtimeId: id }}
          search={{ seats }}
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-gold"
        >
          <ArrowLeft className="h-4 w-4" /> Change seats
        </Link>
        <h1 className="mt-4 text-4xl font-semibold">Checkout</h1>

        {chosen.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-border bg-card/60 p-10 text-center">
            <p className="text-lg">No seats selected, or your seats were just taken.</p>
            <Button asChild variant="gold" className="mt-6">
              <Link to="/book/$showtimeId" params={{ showtimeId: id }} search={{ seats: undefined }}>
                Pick seats
              </Link>
            </Button>
          </div>
        ) : (
          <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
            <form onSubmit={onPay} className="space-y-6 rounded-3xl border border-border bg-card/60 p-6 sm:p-8">
              <div>
                <h2 className="text-xl font-semibold">Your details</h2>
                <p className="text-sm text-muted-foreground">We'll send your QR ticket here.</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="name">Full name</Label>
                  <Input id="name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone</Label>
                  <Input id="phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="09 …" autoComplete="tel" required />
                </div>
              </div>

              <div>
                <h2 className="text-xl font-semibold">Pay with</h2>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {METHODS.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setMethod(m.id)}
                      aria-pressed={method === m.id}
                      className={cn(
                        "flex items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-colors",
                        method === m.id ? "border-gold bg-gold/10 text-foreground" : "border-border text-muted-foreground hover:border-gold/50",
                      )}
                    >
                      <m.icon className="h-4 w-4 text-gold" /> {m.label}
                    </button>
                  ))}
                </div>
              </div>

              <p className="rounded-xl border border-gold/30 bg-gold/5 px-4 py-3 text-xs text-muted-foreground">
                Demo payment — no money is taken yet. Real online payments will be connected before launch.
              </p>

              <Button type="submit" variant="gold" size="xl" className="w-full" disabled={paying}>
                {paying ? <Loader2 className="animate-spin" /> : <Lock />}
                {paying ? "Processing payment…" : `Pay ${formatKyat(total)}`}
              </Button>
            </form>

            <aside className="h-fit overflow-hidden rounded-3xl border border-border bg-card/60">
              <img src={d.movie.poster} alt={d.movie.title} className="h-48 w-full object-cover" />
              <div className="space-y-4 p-6">
                <div>
                  <p className="font-display text-2xl">{d.movie.title}</p>
                  <p className="text-sm text-muted-foreground">
                    {d.cinema.name} · {d.hall.name} ({d.hall.type})
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {formatDay(d.day, { weekday: "long", month: "long", day: "numeric" })} · {formatTime(d.showtime.time)}
                  </p>
                </div>
                <ul className="space-y-1 border-t border-border pt-4 text-sm">
                  {seatLabels(chosen).map((g) => (
                    <li key={g.label} className="flex justify-between">
                      <span>{g.couple ? `Couple sofa ${g.label}` : `Seat ${g.label}`}</span>
                      <span className="text-muted-foreground">{formatKyat(bookingTotal(g.seats, d.hall.type))}</span>
                    </li>
                  ))}
                </ul>
                <div className="flex items-baseline justify-between border-t border-border pt-4">
                  <span className="text-sm text-muted-foreground">Total</span>
                  <span className="font-display text-3xl text-gold">{formatKyat(total)}</span>
                </div>
              </div>
            </aside>
          </div>
        )}
      </section>
    </SiteLayout>
  );
}
