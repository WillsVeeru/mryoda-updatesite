"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Reveal from "./Reveal";
import { ArrowRight, Check, Pin } from "./ui";
import { useRegion, type Country } from "@/context/region.context";
import { INDIA_CITIES, LOCATIONS, type MetroCoverage } from "@/lib/locations-data";
import { Wrap, Section, Label } from "./Shared";

/* ---------- Coverage data (demo) ----------
   "home"  → a phlebotomist can come to the door.
   "hub"   → no home draws yet, but a walk-in collection hub is close by.
   Anything else → not covered yet, capture an email.
   India runs on 6-digit PIN codes, the USA on 5-digit ZIPs, matching checkout.
   Codes for cities with a /locations page come straight from locations-data
   (US metros via LOCATIONS, Hyderabad via INDIA_CITIES) so the checker and the
   city pages can never disagree; the other India cities and Alabama (no city
   page yet) live here. */
type Coverage = MetroCoverage;

const HUBS = {
  hyderabad: { name: "Mr Yoda Hub · Kukatpally", address: "5-90/2 KPHB Main Road, Kukatpally, Hyderabad 500072", hours: "Mon to Sat 6:30 am to 8:00 pm · Sun 7:00 am to 1:00 pm" },
  tirupati: { name: "Mr Yoda Hub · Tirupati", address: "20-3-84 Renigunta Road, Tirupati 517501", hours: "Mon to Sat 6:30 am to 8:00 pm · Sun 7:00 am to 1:00 pm" },
  vizag: { name: "Mr Yoda Hub · Vizag", address: "47-10-14 Diamond Park Road, Dwaraka Nagar, Visakhapatnam 530016", hours: "Mon to Sat 6:30 am to 8:00 pm · Sun 7:00 am to 1:00 pm" },
  guntur: { name: "Mr Yoda Hub · Guntur", address: "12-25-3 Arundelpet, Guntur 522002", hours: "Mon to Sat 6:30 am to 8:00 pm · Sun 7:00 am to 1:00 pm" },
  kakinada: { name: "Mr Yoda Hub · Kakinada", address: "30-9-4 Main Road, Kakinada 533001", hours: "Mon to Sat 6:30 am to 8:00 pm · Sun 7:00 am to 1:00 pm" },
  kadapa: { name: "Mr Yoda Hub · Kadapa", address: "42/331 Nagarajupet, Kadapa 516001", hours: "Mon to Sat 6:30 am to 8:00 pm · Sun 7:00 am to 1:00 pm" },
  birmingham: { name: "Mr Yoda Hub · Birmingham", address: "2100 3rd Ave N, Birmingham, AL 35203", hours: "Mon to Sat 7:00 am to 6:00 pm" },
  huntsville: { name: "Mr Yoda Hub · Huntsville", address: "415 Church St NW, Huntsville, AL 35801", hours: "Mon to Sat 7:00 am to 6:00 pm" },
} as const;

// Alabama is served but has no /locations page yet, so its ZIPs stay local
const ALABAMA: readonly Coverage[] = [
  { code: "35203", area: "Birmingham, AL", kind: "home" },
  { code: "35801", area: "Huntsville, AL", kind: "home" },
  { code: "36104", area: "Montgomery, AL", kind: "home" },
  { code: "35401", area: "Tuscaloosa, AL", kind: "hub", hub: HUBS.birmingham },
  { code: "35630", area: "Florence, AL", kind: "hub", hub: HUBS.huntsville },
];

/* India cities without a /locations page keep their rows here. The Ameenpur →
   Kukatpally hub row also stays: that hub is demo data, so it must not ride into
   the Hyderabad city record that the SEO page publishes. */
const OTHER_INDIA: readonly Coverage[] = [
  { code: "517501", area: "Tirupati", kind: "home" },
  { code: "530001", area: "Visakhapatnam", kind: "home" },
  { code: "530016", area: "Dwaraka Nagar, Visakhapatnam", kind: "home" },
  { code: "522001", area: "Guntur", kind: "home" },
  { code: "522006", area: "Brodipet, Guntur", kind: "home" },
  { code: "533001", area: "Kakinada", kind: "home" },
  { code: "516001", area: "Kadapa", kind: "home" },
  { code: "502032", area: "Ameenpur", kind: "hub", hub: HUBS.hyderabad },
  { code: "517644", area: "Srikalahasti", kind: "hub", hub: HUBS.tirupati },
  { code: "531001", area: "Anakapalle", kind: "hub", hub: HUBS.vizag },
  { code: "520001", area: "Vijayawada", kind: "hub", hub: HUBS.guntur },
  { code: "522201", area: "Tenali", kind: "hub", hub: HUBS.guntur },
  { code: "533101", area: "Rajahmundry", kind: "hub", hub: HUBS.kakinada },
  { code: "516360", area: "Proddatur", kind: "hub", hub: HUBS.kadapa },
];

const COVERAGE: Record<Country, readonly Coverage[]> = {
  India: [...INDIA_CITIES.flatMap((city) => city.coverage), ...OTHER_INDIA],
  USA: [...LOCATIONS.flatMap((metro) => metro.coverage), ...ALABAMA],
};

const REGION_META: Record<Country, { label: string; length: number; sample: string; serving: string }> = {
  India: {
    label: "PIN code",
    length: 6,
    sample: "500034",
    serving: "Serving Hyderabad, Tirupati, Vizag, Guntur, Kakinada and Kadapa today.",
  },
  USA: {
    label: "ZIP code",
    length: 5,
    sample: "22102",
    serving: "USA home collection and in-person locations are awaiting verification.",
  },
};

const BookNow = ({ className = "" }: { className?: string }) => (
  <a
    href="/shop-tests"
    className={`inline-flex items-center gap-2.5 rounded-full bg-brand py-2 pl-5 pr-2 font-14 font-semibold text-white transition-colors hover:bg-[#2a9d40] active:translate-y-px ${className}`}
  >
    Book Now
    <span className="grid h-8 w-8 place-items-center rounded-full bg-white/15">
      <ArrowRight className="h-3.5 w-3.5 -rotate-45" />
    </span>
  </a>
);

/* the result panel slides open under the input once a full code is typed;
   city pages pass `defaultZip` so the checker arrives pre-filled and already
   running its lookup, and `heading` to localize the headline */
export function CoverageChecker({ defaultZip, heading, embedded = false }: { defaultZip?: string; heading?: string; embedded?: boolean } = {}) {
  const { country } = useRegion();
  const meta = REGION_META[country];
  // sanitize the prefill the same way typing is; the mount lookup only runs
  // when it is a complete code for the active region
  const prefill = (defaultZip ?? "").replace(/\D/g, "").slice(0, meta.length);
  const [code, setCode] = useState(prefill);
  const [checking, setChecking] = useState(prefill.length === meta.length);
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  // switching region resets the whole widget (code lengths and datasets
  // differ); skip the mount run so it cannot wipe the defaultZip prefill
  const mounted = useRef(false);
  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    setCode("");
    setChecking(false);
    setEmail("");
    setSubscribed(false);
  }, [country]);

  const complete = code.length === meta.length;

  /* `checking` must rise in the same event as the last digit, not in an effect:
     an effect runs after paint, which would flash the verdict for one frame */
  const onCodeChange = (raw: string) => {
    const v = raw.replace(/\D/g, "").slice(0, meta.length);
    if (v === code) return;
    setCode(v);
    setSubscribed(false);
    setChecking(v.length === meta.length);
  };

  // a short beat between typing the last digit and the verdict, so the
  // response reads as a lookup instead of a popup
  useEffect(() => {
    if (!checking) return;
    const t = setTimeout(() => setChecking(false), 550);
    return () => clearTimeout(t);
  }, [checking, code]);

  const hit = complete ? COVERAGE[country].find((c) => c.code === code) : undefined;
  const verdict = country === "India" && complete && !checking ? (hit ?? { code, area: "", kind: "none" as const }) : undefined;


  const title = heading ?? "Check if we’re in your area.";
  const intro = country === "USA" ? "Enter the collection recipient’s ZIP, even if you are booking from another city. Coverage will be checked for their address." : `Type your ${meta.label} and we’ll tell you on the spot: home collection, a walk-in hub nearby, or not yet. No sign-up required to check.`;

  /* the input pill */
  const pill = (
  <form onSubmit={(e) => e.preventDefault()} className={`relative ${embedded ? "" : "mt-9"}`}>
    <div className={`flex items-center gap-3 rounded-full border border-hair-strong bg-white pl-6 pr-2 shadow-[0_20px_54px_-24px_rgba(6,18,13,.35)] transition-colors focus-within:border-brand max-[600px]:h-14 max-[600px]:pl-5 ${embedded ? "h-14" : "h-16"}`}>
      <Pin className="h-5 w-5 shrink-0 text-muted-2" />
      <input
        type="text"
        inputMode="numeric"
        autoComplete="postal-code"
        value={code}
        onChange={(e) => onCodeChange(e.target.value)}
        placeholder={`Enter your ${meta.label}, e.g. ${meta.sample}`}
        aria-label={`${meta.label} coverage check`}
        className="h-full min-w-0 flex-1 bg-transparent font-16 text-ink outline-none tabular-nums placeholder:text-muted-2"
      />
      <span
        aria-hidden
        className={`grid h-11 w-11 shrink-0 place-items-center rounded-full transition-colors max-[600px]:h-10 max-[600px]:w-10 ${
          verdict ? (verdict.kind === "none" ? "bg-card-2 text-muted" : "bg-optimal text-white") : "bg-card-2 text-muted-2"
        }`}
      >
        {checking ? (
          <span className="h-[18px] w-[18px] animate-spin rounded-full border-2 border-muted-2/40 border-t-muted" />
        ) : verdict && verdict.kind !== "none" ? (
          <Check className="h-[18px] w-[18px]" />
        ) : (
          <Pin className="h-[18px] w-[18px]" />
        )}
      </span>
    </div>
  </form>
  );

  /* the verdict */
  const verdictPanel = (
  <div aria-live="polite">
    {country === "USA" && complete && !checking && <div className="mt-7 rounded-[22px] border border-hair-strong bg-white p-7 text-left"><p className="font-18 font-semibold text-ink">Coverage check is not available yet</p><p className="mt-2 t-secondary">We cannot confirm service for {code}. Please check again when collection booking opens. This does not mean your ZIP is unsupported.</p><button className="btn-secondary mt-4 px-5 py-3" onClick={() => setChecking(true)}>Try again</button></div>}
    <AnimatePresence mode="wait" initial={false}>
      {verdict && (
        <motion.div
          key={`${country}-${verdict.kind}-${verdict.code}`}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.28, ease: [0.22, 0.7, 0.3, 1] }}
          className="mt-7 rounded-[22px] border border-hair-strong bg-white p-7 text-left shadow-[0_24px_50px_-28px_rgba(10,23,18,.4)] max-[600px]:p-5"
        >
          {verdict.kind === "home" && (
            <div className="flex items-center gap-5 max-[600px]:flex-col max-[600px]:items-start max-[600px]:gap-4">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-optimal-tint text-optimal">
                <Check className="h-6 w-6" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-18 font-semibold tracking-[-.01em] text-ink">Home collection available in your area!</p>
                <p className="mt-1 font-14 leading-[1.55] text-muted">
                  {verdict.area} · a certified phlebotomist comes to your door. Morning, evening and weekend
                  slots.
                </p>
              </div>
              <BookNow className="shrink-0" />
            </div>
          )}
          {verdict.kind === "hub" && (
            <div className="flex items-start gap-5 max-[600px]:flex-col max-[600px]:gap-4">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-brand/10 text-accentink">
                <Pin className="h-6 w-6" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-18 font-semibold tracking-[-.01em] text-ink">Walk-in collection near {verdict.area}</p>
                <p className="mt-1 font-14 leading-[1.55] text-muted">
                  No home draws in {verdict.area} yet. Your nearest hub is a short trip away, no appointment
                  needed.
                </p>
                <div className="mt-4 rounded-[14px] bg-card-2 p-4">
                  <p className="font-14 font-semibold text-ink">{verdict.hub.name}</p>
                  <p className="mt-1 font-13 leading-[1.5] text-muted">{verdict.hub.address}</p>
                  <p className="mt-1 font-13 text-muted">{verdict.hub.hours}</p>
                </div>
              </div>
              <BookNow className="shrink-0 max-[600px]:self-end" />
            </div>
          )}
          {verdict.kind === "none" && (
            <div>
              <p className="font-18 font-semibold tracking-[-.01em] text-ink">Not in your area yet.</p>
              <p className="mt-1 font-14 leading-[1.55] text-muted">We&rsquo;ll tell you when that changes.</p>
              {subscribed ? (
                <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-optimal-tint px-4 py-2.5 font-14 font-semibold text-optimal">
                  <Check className="h-4 w-4" /> You&rsquo;re on the list for {code}.
                </p>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setSubscribed(true);
                  }}
                  className="mt-4 flex gap-2.5 max-[600px]:flex-col"
                >
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@email.com"
                    aria-label="Email address for coverage updates"
                    className="min-w-0 flex-1 rounded-full border border-hair-strong bg-white px-5 py-3 font-15 text-ink outline-none transition-colors focus:border-brand"
                  />
                  <button
                    type="submit"
                    className="shrink-0 rounded-full bg-brand px-6 py-3 font-14 font-semibold text-white transition-colors hover:bg-[#2a9d40] active:translate-y-px"
                  >
                    Notify me
                  </button>
                </form>
              )}
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  </div>
  );

  /* embedded: the same checker laid out as a two-column row, for the top of the footer card */
  if (embedded) {
    return (
      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] items-start gap-12 max-[1000px]:grid-cols-1 max-[1000px]:gap-8">
        <div>
          <Label>Coverage</Label>
          <h3 className="mt-4 font-36 font-semibold leading-[1.1] tracking-[-.03em] text-ink max-[600px]:font-24">{title}</h3>
          <p className="mt-4 max-w-[420px] font-15 leading-[1.6] text-muted">{intro}</p>
        </div>
        <div>
          {pill}
          <p className="mt-3 font-13 text-muted">{meta.serving}</p>
          {verdictPanel}
        </div>
      </div>
    );
  }

  return (
    <Section id="coverage" tint line>
      <Wrap>
        <Reveal className="mx-auto max-w-[640px] text-center">
          <Label>Coverage</Label>
          <h2 className="font-40 mt-[18px]">{title}</h2>
          <p className="mt-5 font-18 tracking-[-.01em] text-muted">{intro}</p>
          {pill}
          <p className="mt-4 font-13 text-muted">{meta.serving}</p>
          {verdictPanel}
        </Reveal>
      </Wrap>
    </Section>
  );
}
