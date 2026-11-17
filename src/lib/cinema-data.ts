import crimsonHorizon from "@/assets/posters/crimson-horizon.jpg";
import midnightRain from "@/assets/posters/midnight-rain.jpg";
import lanternSummer from "@/assets/posters/lantern-summer.jpg";
import goldenTemple from "@/assets/posters/golden-temple.jpg";
import theKeeper from "@/assets/posters/the-keeper.jpg";
import fullThrottle from "@/assets/posters/full-throttle.jpg";
import rooftopWaltz from "@/assets/posters/rooftop-waltz.jpg";
import starlightFriend from "@/assets/posters/starlight-friend.jpg";
import lastBlade from "@/assets/posters/last-blade.jpg";
import saturnEdge from "@/assets/posters/saturn-edge.jpg.asset.json";
import goldenDawn from "@/assets/posters/golden-dawn.jpg.asset.json";

/* ------------------------------------------------------------------ */
/* Dates — everything is computed in Yangon time so server and browser */
/* agree. Calendar days are represented as UTC-midnight Date objects.  */
/* ------------------------------------------------------------------ */

export const TIME_ZONE = "Asia/Yangon";
export const COMING_SOON_WINDOW_DAYS = 14;

export function todayInCinemaTz(now: Date = new Date()): Date {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
  return new Date(`${parts}T00:00:00Z`);
}

export function minutesNowInCinemaTz(now: Date = new Date()): number {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: TIME_ZONE,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(now);
  const [h, m] = parts.split(":").map(Number);
  return h * 60 + m;
}

export function addDays(d: Date, days: number): Date {
  return new Date(d.getTime() + days * 86400000);
}

export function dateKey(d: Date): string {
  return d.toISOString().slice(0, 10).replace(/-/g, "");
}

export function dateFromKey(key: string): Date {
  return new Date(`${key.slice(0, 4)}-${key.slice(4, 6)}-${key.slice(6, 8)}T00:00:00Z`);
}

export function formatDay(d: Date, opts: Intl.DateTimeFormatOptions = {}): string {
  return d.toLocaleDateString("en-US", { timeZone: "UTC", ...opts });
}

export function formatTime(hhmm: string): string {
  const h = Number(hhmm.slice(0, 2));
  const m = hhmm.slice(2);
  const suffix = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${m} ${suffix}`;
}

/* ------------------------------------------------------------------ */
/* Movies                                                              */
/* ------------------------------------------------------------------ */

export type Movie = {
  id: string;
  title: string;
  tagline: string;
  synopsis: string;
  genres: string[];
  durationMin: number;
  rating: string;
  language: string;
  director: string;
  cast: string[];
  poster: string;
  /** Wide still (16:9). Used on the 3D cinema screen when present. */
  still?: string;
  status: "now" | "soon";
  /** Days from today until release — only for "soon" movies. */
  releaseInDays?: number;
  score?: number;
};

export const MOVIES: Movie[] = [
  {
    id: "beyond-saturn",
    title: "Beyond Saturn's Edge",
    tagline: "Nobody has ever walked this far from home.",
    synopsis:
      "The first human to reach the moons of a ringed giant discovers a silent shoreline — and evidence that someone else got there first.",
    genres: ["Sci-Fi", "Drama"],
    durationMin: 136,
    rating: "PG-13",
    language: "English",
    director: "Elena Vasquez",
    cast: ["Marcus Lee", "Priya Nair", "Tom Albright"],
    poster: saturnEdge.url,
    still: saturnEdge.url,
    status: "now",
    score: 8.8,
  },
  {
    id: "golden-dawn",
    title: "The Golden Dawn",
    tagline: "A thousand pagodas. One forgotten king.",
    synopsis:
      "In the misty valleys of ancient Bagan, a young monk-scholar uncovers a royal secret hidden in the gold of a thousand stupas.",
    genres: ["Historical", "Epic"],
    durationMin: 148,
    rating: "PG",
    language: "Burmese (English subtitles)",
    director: "Min Thant",
    cast: ["Zaw Lin", "Nandar Hlaing", "Kyaw Htet"],
    poster: goldenDawn.url,
    still: goldenDawn.url,
    status: "now",
    score: 9.1,
  },
  {
    id: "crimson-horizon",
    title: "Crimson Horizon",
    tagline: "The last sunset on a dying world.",
    synopsis:
      "Stranded on a red desert planet beneath a ringed giant, a lone astronaut has seventy hours to repair a broken beacon before the planet's long night begins.",
    genres: ["Sci-Fi", "Adventure"],
    durationMin: 142,
    rating: "PG-13",
    language: "English",
    director: "Mara Ellison",
    cast: ["Jonah Reyes", "Ivy Tran", "Samuel Oduya"],
    poster: crimsonHorizon,
    status: "now",
    score: 8.6,
  },
  {
    id: "midnight-rain",
    title: "Midnight Rain",
    tagline: "Every city has a secret. This one never sleeps.",
    synopsis:
      "A weary detective follows a trail of red umbrellas through the neon backstreets of a city where nobody tells the truth after midnight.",
    genres: ["Thriller", "Noir"],
    durationMin: 118,
    rating: "R",
    language: "English",
    director: "Theo Navarro",
    cast: ["Lena Park", "Victor Hale", "Ana Moreau"],
    poster: midnightRain,
    status: "now",
    score: 8.1,
  },
  {
    id: "lantern-summer",
    title: "Lantern Summer",
    tagline: "One summer. A thousand lights. Forever friends.",
    synopsis:
      "Two boys from a riverside village set out on their bicycles to find the source of the floating lanterns — and discover what home really means.",
    genres: ["Family", "Drama"],
    durationMin: 104,
    rating: "G",
    language: "Burmese (English subtitles)",
    director: "Hnin Wai",
    cast: ["Aung Min", "Kyaw Zin", "Thida Soe"],
    poster: lanternSummer,
    status: "now",
    score: 8.9,
  },
  {
    id: "golden-temple",
    title: "Temple of the Sun King",
    tagline: "Some treasures are guarded by more than stone.",
    synopsis:
      "A disgraced archaeologist races rival hunters through a mist-covered jungle to reach a golden temple that only appears once every hundred years.",
    genres: ["Adventure", "Action"],
    durationMin: 131,
    rating: "PG-13",
    language: "English",
    director: "Rafael Costa",
    cast: ["Daniel Brooks", "Mei Lin", "Omar Haddad"],
    poster: goldenTemple,
    status: "now",
    score: 7.8,
  },
  {
    id: "the-keeper",
    title: "The Keeper",
    tagline: "The light was never meant to keep ships away.",
    synopsis:
      "A new lighthouse keeper arrives on a storm-battered island and begins to notice that the lamp in the tower turns on by itself — always at 3:07 AM.",
    genres: ["Horror", "Mystery"],
    durationMin: 109,
    rating: "R",
    language: "English",
    director: "Ingrid Solberg",
    cast: ["Clara Voss", "Elias Ward"],
    poster: theKeeper,
    status: "now",
    score: 7.5,
  },
  {
    id: "full-throttle",
    title: "Full Throttle",
    tagline: "No brakes. No limits. No way back.",
    synopsis:
      "A retired street racer is pulled into one last mountain run across three borders — with a stolen supercar and the world's fastest police unit on her tail.",
    genres: ["Action"],
    durationMin: 125,
    rating: "PG-13",
    language: "English",
    director: "Marcus Kane",
    cast: ["Nadia Cruz", "Leo Hart", "Kenji Mori"],
    poster: fullThrottle,
    status: "soon",
    releaseInDays: 3,
  },
  {
    id: "rooftop-waltz",
    title: "Rooftop Waltz",
    tagline: "Above the city, they found each other.",
    synopsis:
      "Two strangers who share a rooftop in the same apartment block start leaving each other notes — and a dance lesson changes both their lives.",
    genres: ["Romance", "Drama"],
    durationMin: 112,
    rating: "PG",
    language: "English",
    director: "Sofia Bellini",
    cast: ["Isabel Moreno", "Adrian Shaw"],
    poster: rooftopWaltz,
    status: "soon",
    releaseInDays: 6,
  },
  {
    id: "starlight-friend",
    title: "My Starlight Friend",
    tagline: "The biggest friendship in the whole galaxy.",
    synopsis:
      "When a gentle giant robot crash-lands near her village, a curious girl must help it get home before the meteor shower ends.",
    genres: ["Animation", "Family"],
    durationMin: 96,
    rating: "G",
    language: "English / Burmese dub",
    director: "Yuki Tanaka",
    cast: ["Voice of Mia Chen", "Voice of Bolt Harris"],
    poster: starlightFriend,
    status: "soon",
    releaseInDays: 9,
  },
  {
    id: "last-blade",
    title: "The Last Blade",
    tagline: "Honour burns brighter than fire.",
    synopsis:
      "As his castle falls, the last samurai of a fallen clan must choose between revenge and protecting the heir he swore to guard.",
    genres: ["Action", "Historical"],
    durationMin: 138,
    rating: "R",
    language: "Japanese (English subtitles)",
    director: "Hiro Sato",
    cast: ["Ken Watanabe Jr.", "Aiko Mori"],
    poster: lastBlade,
    status: "soon",
    releaseInDays: 12,
  },
];

export function getMovie(id: string): Movie | undefined {
  return MOVIES.find((m) => m.id === id);
}

export function releaseDate(movie: Movie, today = todayInCinemaTz()): Date | null {
  if (movie.status !== "soon" || movie.releaseInDays == null) return null;
  return addDays(today, movie.releaseInDays);
}

export const NOW_SHOWING = MOVIES.filter((m) => m.status === "now");

/** Movies opening within the next two weeks, soonest first. */
export function comingSoon(): Movie[] {
  return MOVIES.filter(
    (m) =>
      m.status === "soon" &&
      m.releaseInDays != null &&
      m.releaseInDays > 0 &&
      m.releaseInDays <= COMING_SOON_WINDOW_DAYS,
  ).sort((a, b) => (a.releaseInDays ?? 0) - (b.releaseInDays ?? 0));
}

/* ------------------------------------------------------------------ */
/* Cinemas                                                             */
/* ------------------------------------------------------------------ */

export type HallType = "Standard" | "IMAX" | "VIP";

export type Hall = { name: string; type: HallType };

export type Cinema = {
  id: string;
  name: string;
  area: string;
  address: string;
  halls: Hall[];
  features: string[];
};

export const CINEMAS: Cinema[] = [
  {
    id: "downtown",
    name: "Lumière Downtown",
    area: "Downtown",
    address: "88 Sule Pagoda Road, Kyauktada",
    halls: [
      { name: "Hall 1", type: "IMAX" },
      { name: "Hall 2", type: "Standard" },
      { name: "Hall 3", type: "VIP" },
    ],
    features: ["IMAX", "Dolby Atmos", "VIP Lounge"],
  },
  {
    id: "lakeside",
    name: "Lumière Lakeside",
    area: "Kandawgyi",
    address: "12 Kan Yeik Thar Road, Mingalar Taung Nyunt",
    halls: [
      { name: "Hall 1", type: "Standard" },
      { name: "Hall 2", type: "VIP" },
    ],
    features: ["Recliner Seats", "Café Bar"],
  },
  {
    id: "junction",
    name: "Lumière Junction Square",
    area: "Kamayut",
    address: "Level 4, Pyay Road, Kamayut",
    halls: [
      { name: "Hall 1", type: "Standard" },
      { name: "Hall 2", type: "Standard" },
      { name: "Hall 3", type: "IMAX" },
    ],
    features: ["IMAX", "Family Friendly", "Free Parking"],
  },
];

/* ------------------------------------------------------------------ */
/* Showtimes (deterministic — derived from movie, cinema & date)       */
/* ------------------------------------------------------------------ */

const SLOTS = ["1015", "1130", "1300", "1445", "1600", "1730", "1900", "2030", "2145"];

function hash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export type Showtime = {
  id: string;
  movieId: string;
  cinemaId: string;
  hallIndex: number;
  date: string; // yyyymmdd
  time: string; // hhmm
};

export function showtimeId(s: Omit<Showtime, "id">): string {
  return [s.movieId, s.cinemaId, s.hallIndex, s.date, s.time].join("~");
}

export function parseShowtimeId(id: string): Showtime | null {
  const [movieId, cinemaId, hall, date, time] = id.split("~");
  const movie = getMovie(movieId);
  const cinema = CINEMAS.find((c) => c.id === cinemaId);
  const hallIndex = Number(hall);
  if (!movie || !cinema || !cinema.halls[hallIndex]) return null;
  if (!/^\d{8}$/.test(date ?? "") || !/^\d{4}$/.test(time ?? "")) return null;
  return { id, movieId, cinemaId, hallIndex, date, time };
}

/** Which cinemas screen a given movie. */
export function cinemasForMovie(movieId: string): Cinema[] {
  const h = hash(movieId);
  const list = CINEMAS.filter((_, i) => ((h >> i) & 1) === 1 || i === h % CINEMAS.length);
  return list.length ? list : [CINEMAS[0]];
}

export function bookableDays(movie: Movie, today = todayInCinemaTz()): Date[] {
  const start = movie.status === "soon" ? (movie.releaseInDays ?? 0) : 0;
  const days: Date[] = [];
  for (let i = start; i < COMING_SOON_WINDOW_DAYS; i++) days.push(addDays(today, i));
  return days;
}

export function showtimesFor(movieId: string, cinemaId: string, day: Date): Showtime[] {
  const cinema = CINEMAS.find((c) => c.id === cinemaId);
  if (!cinema) return [];
  const date = dateKey(day);
  const h = hash(`${movieId}:${cinemaId}`);
  const hallIndex = h % cinema.halls.length;
  const count = 3 + (hash(`${movieId}:${cinemaId}:${date}`) % 3);
  const offset = h % (SLOTS.length - count);
  return SLOTS.slice(offset, offset + count).map((time, i) => {
    const hall = (hallIndex + (i % 2)) % cinema.halls.length;
    const base = { movieId, cinemaId, hallIndex: hall, date, time };
    return { ...base, id: showtimeId(base) };
  });
}

export function isShowtimePast(s: Showtime, now = new Date()): boolean {
  const today = dateKey(todayInCinemaTz(now));
  if (s.date !== today) return s.date < today;
  const mins = Number(s.time.slice(0, 2)) * 60 + Number(s.time.slice(2));
  return mins <= minutesNowInCinemaTz(now);
}

export function moviesAtCinema(cinemaId: string): Movie[] {
  return MOVIES.filter((m) => cinemasForMovie(m.id).some((c) => c.id === cinemaId));
}

/* ------------------------------------------------------------------ */
/* Seating & pricing                                                   */
/* ------------------------------------------------------------------ */

export const ROWS = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"];
/** Seats per block, left → right. Aisles sit between blocks. */
export const BLOCKS = [4, 10, 4];
export const SEATS_PER_ROW = BLOCKS.reduce((a, b) => a + b, 0);

export type SeatTier = "Front" | "Standard" | "Premium" | "Couple";

/** The back row is made of two-person couple sofas. */
export const COUPLE_ROW = ROWS[ROWS.length - 1];

export function seatTier(row: string): SeatTier {
  const i = ROWS.indexOf(row);
  if (row === COUPLE_ROW) return "Couple";
  if (i <= 1) return "Front";
  if (i >= 7) return "Premium";
  return "Standard";
}

/** Price per seat. A couple sofa is two seats, so it costs twice the Couple price. */
export const TIER_PRICE: Record<SeatTier, number> = {
  Front: 6000,
  Standard: 8000,
  Premium: 10000,
  Couple: 12000,
};

export function isCoupleSeat(seat: string): boolean {
  return seat.charAt(0) === COUPLE_ROW;
}

/**
 * Both seats of the couple sofa a seat belongs to (left seat first).
 * Sofas pair seats 1–2, 3–4, … — every block has an even seat count so a sofa never spans an aisle.
 * Seats outside the couple row return just themselves.
 */
export function seatGroup(seat: string): string[] {
  const p = parseSeat(seat);
  if (!p || p.row !== COUPLE_ROW) return [seat];
  const left = p.num % 2 === 1 ? p.num : p.num - 1;
  return [`${p.row}${left}`, `${p.row}${left + 1}`];
}

/** Collapse a seat list into display labels, e.g. ["F4", "J3–4"]. */
export function seatLabels(seats: string[]): { label: string; seats: string[]; couple: boolean }[] {
  const out: { label: string; seats: string[]; couple: boolean }[] = [];
  const seen = new Set<string>();
  for (const s of seats) {
    if (seen.has(s)) continue;
    const g = seatGroup(s);
    if (g.length === 2 && g.every((x) => seats.includes(x))) {
      g.forEach((x) => seen.add(x));
      out.push({ label: `${g[0]}–${g[1].slice(1)}`, seats: g, couple: true });
    } else {
      seen.add(s);
      out.push({ label: s, seats: [s], couple: false });
    }
  }
  return out;
}

export const HALL_SURCHARGE: Record<HallType, number> = {
  Standard: 0,
  IMAX: 4000,
  VIP: 7000,
};

export function seatPrice(seat: string, hallType: HallType): number {
  return TIER_PRICE[seatTier(seat.charAt(0))] + HALL_SURCHARGE[hallType];
}

export function bookingTotal(seats: string[], hallType: HallType): number {
  return seats.reduce((sum, s) => sum + seatPrice(s, hallType), 0);
}

export function formatKyat(n: number): string {
  return `${n.toLocaleString("en-US")} Ks`;
}

export function parseSeat(seat: string): { row: string; rowIndex: number; num: number } | null {
  const m = /^([A-J])(\d{1,2})$/.exec(seat);
  if (!m) return null;
  const num = Number(m[2]);
  if (num < 1 || num > SEATS_PER_ROW) return null;
  return { row: m[1], rowIndex: ROWS.indexOf(m[1]), num };
}

/** Seats already sold for a showtime (deterministic demo occupancy). */
export function soldSeats(showtime: string): Set<string> {
  const sold = new Set<string>();
  const base = hash(showtime);
  const density = 0.18 + (base % 30) / 100;
  ROWS.forEach((row, r) => {
    for (let n = 1; n <= SEATS_PER_ROW; n++) {
      const v = hash(`${showtime}:${row}${n}`) / 0xffffffff;
      // Middle rows/seats sell faster
      const centre = 1 - Math.abs(n - SEATS_PER_ROW / 2) / SEATS_PER_ROW;
      const rowPop = r >= 4 && r <= 8 ? 1.2 : 0.8;
      if (v < density * centre * rowPop * 1.3) seatGroup(`${row}${n}`).forEach((x) => sold.add(x));
    }
  });
  return sold;
}

export function parseSeatList(s: string | undefined): string[] {
  if (!s) return [];
  // Couple sofas are always booked whole, so a half sofa in the link brings its partner along.
  return Array.from(new Set(s.split(",").filter((x) => parseSeat(x) !== null).flatMap(seatGroup)));
}

export function showtimeDetails(id: string) {
  const showtime = parseShowtimeId(id);
  if (!showtime) return null;
  const movie = getMovie(showtime.movieId)!;
  const cinema = CINEMAS.find((c) => c.id === showtime.cinemaId)!;
  const hall = cinema.halls[showtime.hallIndex];
  return { showtime, movie, cinema, hall, day: dateFromKey(showtime.date) };
}

export const MAX_SEATS_PER_BOOKING = 8;
