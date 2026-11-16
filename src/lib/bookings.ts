import { useEffect, useState } from "react";

export type Booking = {
  id: string;
  code: string;
  showtimeId: string;
  seats: string[];
  total: number;
  name: string;
  email: string;
  phone: string;
  paymentMethod: string;
  createdAt: string;
};

const KEY = "lumiere.bookings.v1";
const EVENT = "lumiere-bookings-changed";

function read(): Booking[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Booking[]) : [];
  } catch {
    return [];
  }
}

export function saveBooking(b: Booking) {
  const all = read();
  all.unshift(b);
  window.localStorage.setItem(KEY, JSON.stringify(all));
  window.dispatchEvent(new Event(EVENT));
}

export function generateBookingCode(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  for (const b of bytes) out += alphabet[b % alphabet.length];
  return `LUM-${out.slice(0, 4)}-${out.slice(4)}`;
}

/** Client-only list of bookings saved on this device. `null` until hydrated. */
export function useBookings(): Booking[] | null {
  const [list, setList] = useState<Booking[] | null>(null);
  useEffect(() => {
    const sync = () => setList(read());
    sync();
    window.addEventListener(EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  return list;
}

export function bookedSeatsFor(bookings: Booking[] | null, showtimeId: string): Set<string> {
  const s = new Set<string>();
  bookings?.filter((b) => b.showtimeId === showtimeId).forEach((b) => b.seats.forEach((x) => s.add(x)));
  return s;
}

export function ticketPayload(b: Booking): string {
  return `LUMIERE|${b.code}|${b.showtimeId}|${b.seats.join(",")}`;
}
