/* Yoda Lounge inside Mr Yoda (India, 20 Nov 2026; Sudhakar: "finish the Mr Yoda lounge e-commerce").
   The Horizon Assessments are sold through the main cart and checkout; the visit is booked as a
   Lounge session instead of a home or lab collection. Rules from Chaitanya's "Yoda Lounge Launch
   Requirements" (Rev 2, 9 Nov 2026): six two-hour sessions a day, 8:00 AM to 6:00 PM starts, five
   patient places in each, one place per booked person. */

export const LOUNGE_SOURCE = "lounge";
export const LOUNGE_NAME = "Yoda Longevity";
export const LOUNGE_AREA = "Madhapur, Hyderabad";
export const LOUNGE_ADDRESS = "Yoda Longevity, Inorbit Mall Road, Madhapur, Hyderabad";
/* bookings open on this date (the pre-launch site's opening date) */
export const LOUNGE_OPENS = "2026-12-21";
export const LOUNGE_PLACES = 5;

export interface LoungeSession {
  start: string;
  end: string;
  hour: number; // 24h start, for "already passed today"
}
export const LOUNGE_SESSIONS: readonly LoungeSession[] = [
  { start: "8:00 AM", end: "10:00 AM", hour: 8 },
  { start: "10:00 AM", end: "12:00 PM", hour: 10 },
  { start: "12:00 PM", end: "2:00 PM", hour: 12 },
  { start: "2:00 PM", end: "4:00 PM", hour: 14 },
  { start: "4:00 PM", end: "6:00 PM", hour: 16 },
  { start: "6:00 PM", end: "8:00 PM", hour: 18 },
];
export const loungeSessionLabel = (start: string): string => {
  const s = LOUNGE_SESSIONS.find((x) => x.start === start);
  return s ? `${s.start} - ${s.end}` : start;
};

/* Part payment: the amount paid now for each person when a booking is reserved instead of paid in
   full; the balance is paid at the Lounge. Not confirmed yet (the Mr Yoda payment flow is being
   built), so it is null and the checkout offers full payment only. Set the rupee amount here to
   switch the choice on. */
export const LOUNGE_ADVANCE_IN: number | null = null;

export const isLoungeId = (id: string) => id.startsWith(`${LOUNGE_SOURCE}:`);

/* Places already taken in a session. Stand-in until the shared slot API is connected (website,
   Mr Yoda and the care team book from the same five places): a steady figure per date and
   session, so the board looks the same on every visit. */
export function loungeTaken(dateISO: string, start: string): number {
  if (!dateISO) return 0;
  let h = 7;
  for (const ch of `${dateISO}|${start}`) h = (h * 31 + ch.charCodeAt(0)) % 9973;
  const spread = [0, 0, 1, 1, 2, 2, 3, 4, 5, 0, 1, 3];
  return spread[h % spread.length];
}
export const loungeFree = (dateISO: string, start: string): number => Math.max(0, LOUNGE_PLACES - loungeTaken(dateISO, start));

/* the days offered on the board: a week of dates from tomorrow, or from the opening day until then */
const pad2 = (n: number) => String(n).padStart(2, "0");
const isoOf = (d: Date) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
export function loungeDays(count = 7): string[] {
  const first = new Date();
  first.setHours(12, 0, 0, 0);
  first.setDate(first.getDate() + 1);
  const opens = new Date(`${LOUNGE_OPENS}T12:00:00`);
  const from = first > opens ? first : opens;
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(from);
    d.setDate(from.getDate() + i);
    return isoOf(d);
  });
}

/* the session picked on the Lounge page (/lounge) travels to the checkout in sessionStorage */
export const LOUNGE_PICK_KEY = "mryoda_lounge_pick";

/* ---- 24 Nov 2026: the rest of Chaitanya's booking flow (BKG-01, BKG-04, OUT-02) ---- */

/* Home blood draw (BKG-01: "home draw windows that fit before the chosen Lounge start", same date).
   One-hour morning windows; a window is offered when it ends at least LOUNGE_DRAW_GAP_HOURS before the
   session starts, so the 8:00 AM session has one window and sessions from noon have all five.
   The first window (6:00 AM) and the one-hour gap are stand-ins until operations confirm them; home
   phlebotomy capacity (collector, area, window) is a separate inventory and is not modelled here. */
export const LOUNGE_DRAW_GAP_HOURS = 1;
export const LOUNGE_DRAW_WINDOWS: readonly { label: string; endHour: number }[] = [
  { label: "6:00 - 7:00 AM", endHour: 7 },
  { label: "7:00 - 8:00 AM", endHour: 8 },
  { label: "8:00 - 9:00 AM", endHour: 9 },
  { label: "9:00 - 10:00 AM", endHour: 10 },
  { label: "10:00 - 11:00 AM", endHour: 11 },
];
export function loungeDrawWindows(start: string): string[] {
  const s = LOUNGE_SESSIONS.find((x) => x.start === start);
  return s ? LOUNGE_DRAW_WINDOWS.filter((w) => w.endHour + LOUNGE_DRAW_GAP_HOURS <= s.hour).map((w) => w.label) : [];
}

/* Therapies asked for with a booking (BKG-01 "package and eligible add-ons"; OUT-02 and figure 4:
   after the consultation the physician clears a therapy, the guest adds and pays for the approved
   service at the centre, and it runs the same day if the session has time or is booked for later).
   So a therapy on a booking is a request: no price and nothing charged online. The keys are the
   care services' keys (lib/lounge-care-data.ts). The choice made on the Longevity pages travels to
   the checkout in sessionStorage, like the session pick. */
export const LOUNGE_THERAPIES_KEY = "mryoda_lounge_therapies";
export const LOUNGE_THERAPIES_EVENT = "mryoda:lounge-therapies";
export function readLoungeTherapies(): string[] {
  try {
    const raw = typeof window === "undefined" ? null : window.sessionStorage.getItem(LOUNGE_THERAPIES_KEY);
    const v = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(v) ? v.filter((k): k is string => typeof k === "string") : [];
  } catch {
    return [];
  }
}
export function writeLoungeTherapies(keys: readonly string[]): void {
  try {
    if (keys.length) window.sessionStorage.setItem(LOUNGE_THERAPIES_KEY, JSON.stringify(keys));
    else window.sessionStorage.removeItem(LOUNGE_THERAPIES_KEY);
    window.dispatchEvent(new Event(LOUNGE_THERAPIES_EVENT));
  } catch {
    /* no storage: the choice stays on this page only */
  }
}
