/** Integration boundary. No demo ZIP list or generated availability is used by the USA flow. */
export type RecipientAddress = { name: string; phone: string; line1: string; city: string; state: string; zip: string };
export type CollectionWindow = { id: string; startsAt: string; endsAt: string; timeZone: string; locationId?: string };
export type CollectionAvailability =
  | { status: "available"; windows: CollectionWindow[] }
  | { status: "uncovered" | "no-slots" | "unavailable" | "error"; message?: string };
export interface UsaCollectionProvider {
  availability(address: RecipientAddress, mode: "home" | "lab"): Promise<CollectionAvailability>;
  revalidate(window: CollectionWindow, address: RecipientAddress): Promise<boolean>;
}
/** Replace only with an approved integration. An unavailable provider is not an uncovered ZIP. */
export const usaCollectionProvider: UsaCollectionProvider = {
  async availability() { return { status: "unavailable" }; },
  async revalidate() { return false; },
};
export const validUsaZip = (zip: string) => /^\d{5}(?:-\d{4})?$/.test(zip.trim());
export function validCollectionWindow(window: CollectionWindow, now = Date.now()): boolean {
  const start = Date.parse(window.startsAt), end = Date.parse(window.endsAt);
  if (!window.id || !/(Z|[+-]\d{2}:\d{2})$/.test(window.startsAt) || !/(Z|[+-]\d{2}:\d{2})$/.test(window.endsAt) || !Number.isFinite(start) || start <= now || end - start !== 2 * 60 * 60 * 1000) return false;
  try { new Intl.DateTimeFormat("en-US", { timeZone: window.timeZone }).format(start); return !!window.timeZone; } catch { return false; }
}
export function collectionWindowLabel(window: CollectionWindow): string {
  const date = new Intl.DateTimeFormat("en-US", { timeZone: window.timeZone, weekday: "short", month: "short", day: "numeric", year: "numeric" });
  const time = new Intl.DateTimeFormat("en-US", { timeZone: window.timeZone, hour: "numeric", minute: "2-digit", timeZoneName: "short" });
  return `${date.format(new Date(window.startsAt))} · ${time.format(new Date(window.startsAt))}–${time.format(new Date(window.endsAt))} (${window.timeZone})`;
}
