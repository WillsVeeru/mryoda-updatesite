"use client";

import { useMemo, useState } from "react";
import Reveal from "./Reveal";
import { Wrap, Section, Label } from "./Shared";
import { ArrowRight, Chevron, Close, Pin, Search } from "./ui";
import { CentresMap } from "./CentresMap";
import { CENTRES, CENTRE_CITIES, centreMatches, directionsUrl, telHref, type Centre } from "@/lib/centres-data";

/* ============================================================
   Diagnostics Centres (/centres): "Find a centre near you."
   A compact header, then one locator that fits the viewport on
   desktop: search + city select on top, the address cards in a
   scrolling column on the left, the shared map (CentresMap) on
   the right. Selecting a card pans the map to its pin; clicking a
   pin highlights its card. Every card has Call now / Directions.
   The city control is a <select>, so it scales to any number of
   cities without a pill row that wraps or scrolls.
   ============================================================ */

/* local icons (same 24x24 / stroke 1.7 recipe as ui.tsx) */
const PhoneIcon = ({ className = "h-5 w-5" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
    <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" />
  </svg>
);
const DirectionsIcon = ({ className = "h-5 w-5" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
    <path d="M12 2.6 21.4 12 12 21.4 2.6 12 12 2.6Z" />
    <path d="M9.5 14v-1.5A1.5 1.5 0 0 1 11 11h3.5M12.8 9.3 14.5 11l-1.7 1.7" />
  </svg>
);

const BTN = "inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 font-14 font-semibold tracking-[-.01em] whitespace-nowrap transition-colors";

export function CentresPage() {
  const [city, setCity] = useState<string>("");
  const [q, setQ] = useState<string>("");
  const [activeId, setActiveId] = useState<string | null>(null);

  const shown = useMemo(
    () => CENTRES.filter((c) => (!city || c.city === city) && centreMatches(c, q)),
    [city, q],
  );
  /* a selection that the filters just removed simply stops applying */
  const active = activeId && shown.some((c) => c.id === activeId) ? activeId : null;
  const toggle = (id: string | null) => setActiveId((prev) => (id !== null && prev === id ? null : id));

  const query = q.trim();
  const count = `${shown.length} ${shown.length === 1 ? "centre" : "centres"}${city ? ` in ${city}` : ""}${query ? ` for “${query}”` : ""}`;

  return (
    <Section className="!pb-12 !pt-10 max-[600px]:!pb-8 max-[600px]:!pt-6">
      <Wrap>
        {/* header + toolbar on one band */}
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
          <div className="max-w-[560px]">
            <Label>Diagnostics Centres</Label>
            <h1 className="mt-3 font-40 font-semibold leading-[1.05] tracking-[-.03em] text-ink max-[600px]:font-32">Find a centre near you.</h1>
            <p className="mt-2.5 font-15 leading-[1.55] text-muted">Prefer to walk in rather than book a home visit? Find your nearest Mr Yoda diagnostics centre below.</p>
          </div>

          <div className="flex flex-wrap items-center gap-3 max-[600px]:basis-full">
            <form role="search" onSubmit={(e) => e.preventDefault()} className="min-w-[320px] flex-1 max-[600px]:min-w-0 max-[600px]:basis-full">
              <div className="flex h-13 items-center gap-3 rounded-full border border-hair-strong bg-white pl-5 pr-2 transition-[border-color,box-shadow] focus-within:border-brand focus-within:ring-4 focus-within:ring-brand/10">
                <Search className="h-5 w-5 shrink-0 text-muted-2" />
                <input
                  type="search"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Escape" && q) {
                      e.preventDefault();
                      setQ("");
                    }
                  }}
                  placeholder="Search by centre, area or PIN code"
                  aria-label="Search centres by name, area or PIN code"
                  aria-controls="centre-results"
                  autoComplete="off"
                  className="h-full min-w-0 flex-1 bg-transparent font-15 text-ink outline-none placeholder:text-muted-2 [&::-webkit-search-cancel-button]:hidden"
                />
                {q && (
                  <button
                    type="button"
                    onClick={() => setQ("")}
                    aria-label="Clear search"
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-[#ecf7ee] hover:text-ink"
                  >
                    <Close className="h-4 w-4" />
                  </button>
                )}
              </div>
            </form>

            {/* city select: one control however many cities open */}
            <label className="relative block max-[600px]:basis-full">
              <span className="sr-only">Filter by city</span>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="h-13 w-full appearance-none rounded-full border border-hair-strong bg-white pl-5 pr-11 font-15 font-semibold text-ink outline-none transition-[border-color,box-shadow] focus:border-brand focus:ring-4 focus:ring-brand/10 min-[601px]:w-[210px]"
              >
                <option value="">All cities</option>
                {CENTRE_CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <Chevron className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            </label>
          </div>
        </div>

        <p id="centre-count" role="status" aria-live="polite" className="mt-5 font-13 font-semibold text-muted">
          {count}
        </p>

        {/* locator: scrolling list + map, one viewport tall on desktop */}
        <div className="mt-3 grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-5 max-[1000px]:grid-cols-1 max-[1000px]:gap-4 min-[1001px]:h-[calc(100svh-22.5rem)] min-[1001px]:max-h-[720px] min-[1001px]:min-h-[380px]">
          <ul
            id="centre-results"
            data-lenis-prevent
            className="grid content-start gap-3 min-[1001px]:h-full min-[1001px]:overflow-y-auto min-[1001px]:pr-1.5 [scrollbar-color:#cfd6d1_transparent] [scrollbar-width:thin]"
          >
            {shown.map((c) => (
              <CentreCard key={c.id} centre={c} active={active === c.id} onToggle={() => toggle(c.id)} />
            ))}

            {shown.length === 0 && (
              <li>
                <div className="rounded-[24px] border border-dashed border-hair-strong bg-card-2 px-8 py-12 text-center max-[600px]:px-6 max-[600px]:py-10">
                  <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-white text-muted-2 ring-1 ring-black/[.05]">
                    <Search className="h-5 w-5" />
                  </span>
                  <h2 className="mt-5 font-20 font-semibold leading-[1.25] tracking-[-.015em]">
                    {query ? `No centres match “${query}”.` : `No centres in ${city} yet.`}
                  </h2>
                  <p className="mx-auto mt-2 max-w-[380px] font-14 leading-[1.6] text-muted">Try a nearby area or PIN code, or book a home visit instead.</p>
                  <div className="mt-6 flex flex-wrap justify-center gap-2.5">
                    {query && (
                      <button type="button" onClick={() => setQ("")} className={`${BTN} border border-hair-strong bg-white text-ink hover:border-brand/55 hover:bg-white/60`}>
                        <Close className="h-4 w-4" />
                        Clear search
                      </button>
                    )}
                    <a href="/shop-tests" className={`${BTN} bg-brand text-white hover:bg-[#2a9d40]`}>
                      Book a home visit <ArrowRight className="h-4 w-4" />
                    </a>
                  </div>
                </div>
              </li>
            )}
          </ul>

          <CentresMap
            centres={shown}
            activeId={active}
            onSelect={toggle}
            className="min-[1001px]:h-full max-[1000px]:order-first max-[1000px]:h-[380px] max-[600px]:h-[300px]"
          />
        </div>

        {/* home-collection nudge, close to the footer */}
        <Reveal className="mt-8 max-[600px]:mt-6">
          <div className="flex flex-wrap items-center justify-between gap-5 rounded-[24px] bg-[linear-gradient(135deg,#133024_0%,#0A1812_100%)] px-8 py-6 text-white max-[600px]:px-6 max-[600px]:py-5">
            <div className="max-w-[560px]">
              <h2 className="font-22 font-semibold tracking-[-.02em] text-white">Rather not step out?</h2>
              <p className="mt-1.5 font-14 leading-[1.6] text-white/75">Free home sample collection is included on every booking, no minimum order value, 7 days a week.</p>
            </div>
            <a href="/shop-tests" className={`${BTN} shrink-0 bg-brand text-white hover:bg-[#2a9d40]`}>
              Book a home visit <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </Reveal>
      </Wrap>
    </Section>
  );
}

/* ---------- address card ---------- */
function CentreCard({ centre: c, active, onToggle }: { centre: Centre; active: boolean; onToggle: () => void }) {
  return (
    <li>
      <article
        onClick={onToggle}
        aria-current={active ? "true" : undefined}
        className={`cursor-pointer rounded-[22px] border bg-white p-5 transition-[border-color,box-shadow] duration-200 ${
          active ? "border-brand shadow-[0_24px_48px_-30px_rgba(10,23,18,.4)]" : "border-hair-strong hover:border-brand/55 hover:shadow-[0_20px_44px_-32px_rgba(10,23,18,.3)]"
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggle();
            }}
            aria-pressed={active}
            aria-label={`Show ${c.name} on the map`}
            className={`grid h-10 w-10 shrink-0 place-items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/25 ${
              active ? "bg-brand text-white" : "bg-brand/10 text-accentink hover:bg-brand/15"
            }`}
          >
            <Pin className="h-5 w-5" />
          </button>
          <div className="flex flex-wrap items-center justify-end gap-1.5">
            {active && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand/10 px-2.5 py-1 font-12 font-semibold text-accentink">
                <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-brand" />
                On the map
              </span>
            )}
            <span className="rounded-full bg-card-2 px-2.5 py-1 font-12 font-semibold text-ink-2">{c.city}</span>
            {c.hq && <span className="rounded-full bg-brand px-2.5 py-1 font-12 font-semibold text-white">HQ</span>}
          </div>
        </div>

        <h2 className="mt-3.5 font-18 font-semibold leading-[1.25] tracking-[-.015em]">
          {c.name}
          {c.area && <span className="font-normal text-muted"> · {c.area}</span>}
        </h2>
        <address className="mt-1.5 font-14 not-italic leading-[1.55] text-muted">{c.address}</address>
        {c.landmark && <p className="mt-1 font-13 text-muted-2">Landmark: {c.landmark}</p>}

        <dl className="mt-3.5 grid gap-1 border-t border-hair pt-3.5 font-14">
          {c.hours && (
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Hours</dt>
              <dd className="text-right font-semibold text-ink">{c.hours}</dd>
            </div>
          )}
          <div className="flex justify-between gap-3">
            <dt className="text-muted">Phone</dt>
            <dd className="text-right font-semibold text-ink">{c.phone}</dd>
          </div>
        </dl>

        <div className="mt-4 flex flex-wrap gap-2">
          <a
            href={telHref(c.phone)}
            onClick={(e) => e.stopPropagation()}
            aria-label={`Call ${c.name}`}
            className={`${BTN} bg-brand text-white hover:bg-[#2a9d40] active:translate-y-px`}
          >
            <PhoneIcon className="h-4 w-4" />
            Call now
          </a>
          <a
            href={directionsUrl(c)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            aria-label={`Get directions to ${c.name} (opens Google Maps)`}
            className={`${BTN} border border-brand/35 bg-brand/10 text-accentink hover:bg-brand/15`}
          >
            <DirectionsIcon className="h-4 w-4" />
            Directions
          </a>
        </div>
      </article>
    </li>
  );
}
