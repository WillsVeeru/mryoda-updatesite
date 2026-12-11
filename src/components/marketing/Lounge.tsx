"use client";

/* The Lounge inside Mr Yoda (India). Fourth pass, 20 Nov 2026. The user's steer, in order: Mr Yoda's brand
   system (no dark theme); full information; proper pages; the pre-launch site's photographs, copy and
   section order; a hero that is not "all occupied with text"; and, after reviewing the third pass as
   "not that great": the pre-launch site's own LAYOUTS, in Mr Yoda's fonts, green and light grounds.
   So each section follows the Yoda Longevity pre-launch page (release v16.11):
     hero            the photograph on top (its ten-photo slideshow), the words in a band under it
     section heads   the heading on the left, the words on the right
     Horizons        three tall portraits, the name on the photograph
     visit           numbered rows
     horizon within  one wide banner, then a row of five
     care            a large photograph beside three tabs
     assessment page every area stacked, with an index that stays beside it
   Pages: /longevity, /longevity/horizon-men | -women | -children, /longevity/care, /longevity/programmes
   (the section was called "Lounge" until the user renamed it to "Longevity", 20 Nov 2026; file, data and
   photo folder names keep the old word).
   Copy: lib/lounge-content.ts and lib/lounge-care-data.ts. Booking goes through the main cart. */

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Wrap, Section } from "./Shared";
import Reveal from "./Reveal";
import { ArrowRight, Check, Pin, Plus } from "./ui";
import { useStickyFit } from "./useStickyFit";
import { addHorizon } from "@/lib/longevity/store";
import { CARDS, HORIZONS as LV_HORIZONS, inr as lvInr } from "@/lib/longevity/data";
import { openVisit } from "@/components/longevity/ui";
import { PCard, cardTilt } from "@/components/longevity/PCard";
import { catalogById, priceStr, wasStr } from "@/lib/catalog";
import { LOUNGE_CARE_SERVICES, LOUNGE_PROGRAMME_DETAILS, LOUNGE_THERAPY_ALT, therapyByKey, therapyImage } from "@/lib/lounge-care-data";
import { useLoungeTherapies } from "./useLoungeTherapies";
import { THERAPY_NOTE } from "./checkout/LoungeTherapies";
import { TherapyDrawer } from "./TherapyDrawer";
import { therapyFrom, therapyTime } from "@/lib/lounge-therapy-details";
import {
  CHILD_AREAS,
  HORIZON_PAGES,
  HORIZON_PLANS,
  LOUNGE_ABOUT,
  LOUNGE_AREAS,
  LOUNGE_AREAS_NOTE,
  LOUNGE_CARE,
  LOUNGE_CARE_BOOK,
  LOUNGE_CARE_IMAGES,
  LOUNGE_CONTACT,
  LOUNGE_FACTS,
  LOUNGE_FAQS,
  LOUNGE_HERO_SLIDES,
  LOUNGE_LEAVE,
  LOUNGE_MYHEALTH,
  LOUNGE_MYHEALTH_NOTE,
  LOUNGE_OPTIONAL,
  LOUNGE_OPTIONAL_IMAGES,
  LOUNGE_PAGES,
  LOUNGE_PROGRAMMES,
  LOUNGE_PROGRAMME_PARTS,
  LOUNGE_STEPS,
  type HorizonPage,
  type LoungeArea,
} from "@/lib/lounge-content";

const PHOTO = "w-full rounded-[28px] object-cover max-[600px]:rounded-[20px]";
const LINK = "inline-flex min-h-11 items-center gap-1.5 t-label text-accentink transition-colors hover:text-emerald";
/* every section sits on the same two columns, so headings share one left edge and the words, lists and
   answers beside them share another, all the way down the page */
const COLS = "grid grid-cols-[minmax(0,5fr)_minmax(0,7fr)] items-start gap-x-[clamp(32px,5vw,96px)] gap-y-7";
const PORTRAIT_MQ = "(max-width: 767px) and (orientation: portrait)";
const slugOf = (name: string) => HORIZON_PAGES.find((p) => p.plan.name === name)?.slug ?? "horizon-men";
const idOf = (name: string) => name.toLowerCase().replace(/[^a-z]+/g, "-");

/* ---------- hero ---------- */

const HOLD_MS = 3600;
const FADE_MS = 1200;
const slideSrc = (i: number, tall: boolean) => `/lounge/hero/${LOUNGE_HERO_SLIDES[i].name}${tall ? "-portrait" : ""}.webp`;

/* The pre-launch hero's ten photographs, in its order and timing. Only the photo on screen and the one
   arriving are in the page; each is decoded before its turn, and the sequence rests while the hero is off
   screen or the tab is hidden. Reduced motion keeps the first photograph. */
function HeroSlides() {
  const box = useRef<HTMLDivElement>(null);
  const [cur, setCur] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  useEffect(() => {
    const el = box.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let alive = true;
    let onScreen = true;
    let at = 0;
    let timer = 0;
    const io = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; }, { threshold: 0.05 });
    io.observe(el);
    const wait = () => { timer = window.setTimeout(turn, HOLD_MS); };
    const turn = () => {
      if (!alive) return;
      if (!onScreen || document.hidden) return wait();
      const next = (at + 1) % LOUNGE_HERO_SLIDES.length;
      const img = new Image();
      img.src = slideSrc(next, window.matchMedia(PORTRAIT_MQ).matches);
      const show = () => {
        if (!alive) return;
        setPrev(at);
        setCur(next);
        at = next;
        wait();
      };
      img.decode().then(show, show);
    };
    wait();
    return () => { alive = false; window.clearTimeout(timer); io.disconnect(); };
  }, []);
  const layer = (i: number, top: boolean) => (
    <picture key={`${i}-${top ? "in" : "out"}`}>
      <source media={PORTRAIT_MQ} srcSet={slideSrc(i, true)} />
      <img
        src={slideSrc(i, false)}
        alt={top ? LOUNGE_HERO_SLIDES[i].alt : ""}
        fetchPriority={i === 0 ? "high" : undefined}
        decoding={i === 0 ? "sync" : "async"}
        className="absolute inset-0 h-full w-full object-cover"
        style={top && prev !== null ? { animation: `lounge-hero-fade ${FADE_MS}ms ease both` } : undefined}
      />
    </picture>
  );
  return (
    <div ref={box} className="absolute inset-0">
      {prev !== null && prev !== cur && layer(prev, false)}
      {layer(cur, true)}
    </div>
  );
}

/* The hero, "immersive arrival" (the user's pick from the hero options, 20 Nov 2026): the photograph is the
   whole first screen, held in a rounded frame, and the words sit in one white card at its lower left, so the
   picture reads as the place you are arriving at. The site header floats over the top of the frame. The card
   is in the flow of the frame, so on a short screen the hero grows instead of cutting the card.
   Layout in globals.css (.lg-hero). `photo` is one still; without it the slideshow plays. */
function BandHero({
  photo,
  title,
  children,
  facts,
}: {
  photo?: { wide: string; tall: string; alt: string; position?: string };
  title: string;
  children: React.ReactNode;
  facts: readonly { title: string; note?: string }[];
}) {
  return (
    <section data-lounge-hero className="lg-hero">
      <div className="lg-hero-scene">
        <div className="lg-hero-photo">
          {photo ? (
            <picture>
              <source media={PORTRAIT_MQ} srcSet={photo.tall} />
              <img src={photo.wide} alt={photo.alt} fetchPriority="high" className={photo.position ?? ""} />
            </picture>
          ) : (
            <HeroSlides />
          )}
        </div>
        <div className="lg-hero-card">
          <h1 className="t-h1">{title}</h1>
          <div className="lg-hero-words">{children}</div>
          <ul className="lg-hero-facts" data-n={facts.length}>
            {facts.map((f) => (
              <li key={f.title}>
                <span className="block t-label">{f.title}</span>
                {f.note && <span className="mt-0.5 block t-caption">{f.note}</span>}
              </li>
            ))}
          </ul>
        </div>
        <p className="lg-hero-place"><Pin className="h-4 w-4 text-accentink" />Madhapur, Hyderabad</p>
      </div>
    </section>
  );
}

/* ---------- shared pieces ---------- */

/* the Lounge's own pages, as a row under the hero */
function LoungeTabs() {
  const path = (usePathname() ?? "").replace(/\/$/, "") || "/";
  return (
    <div className="border-y border-hair-strong bg-white">
      <Wrap className="flex items-center justify-between gap-6">
        <nav aria-label="Yoda Longevity pages" data-lenis-prevent-horizontal className="-mx-[var(--gutter)] flex gap-7 overflow-x-auto px-[var(--gutter)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden max-[600px]:gap-6">
          {LOUNGE_PAGES.map((p) => {
            const on = path === p.href;
            return (
              <a key={p.href} href={p.href} aria-current={on ? "page" : undefined} className={`relative shrink-0 whitespace-nowrap py-4 font-15 font-medium transition-colors ${on ? "text-ink" : "text-ink-2 hover:text-ink"}`}>
                {p.label}
                {on && <span aria-hidden className="absolute inset-x-0 bottom-0 h-[3px] rounded-full bg-brand" />}
              </a>
            );
          })}
        </nav>
        <Link href="/longevity#book" className="btn-primary btn-deep min-h-11 shrink-0 px-5 font-14 max-[900px]:hidden">Book your Horizon</Link>
      </Wrap>
    </div>
  );
}

/* the pre-launch section head: the heading on the left, the words on the right */
function SplitHead({ title, sub, children, action }: { title: string; sub?: string; children?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className={`${COLS} mb-[clamp(32px,4vw,64px)] max-[900px]:grid-cols-1 max-[900px]:gap-y-5`}>
      <Reveal as="h2" variant="words" className="t-h2 max-w-[520px]">{title}</Reveal>
      <Reveal variant="fade" className="max-w-[600px] pt-2 max-[900px]:pt-0">
        {sub && <p className="t-title">{sub}</p>}
        {children && <p className={`t-lead ${sub ? "mt-3" : ""}`}>{children}</p>}
        {action && <div className="mt-4">{action}</div>}
      </Reveal>
    </div>
  );
}

function Ticks({ items, className = "" }: { items: readonly string[]; className?: string }) {
  return (
    <ul className={`grid gap-2.5 ${className}`}>
      {items.map((t) => (
        <li key={t} className="flex items-start gap-2.5 t-secondary">
          <Check className="mt-[3px] h-4 w-4 shrink-0 text-accentink" />
          <span>{t}</span>
        </li>
      ))}
    </ul>
  );
}

/* Horizon, then the Yoda Longevity booking (9 Dec 2026: the pre-launch booking flow replaces the 23 Nov session board).
   The date, the 150-minute arrival window, the place, who is coming and the fasting sample are chosen at checkout. */
function BookingCard({ initial, asked = 0 }: { initial?: string; asked?: number }) {
  const { ref, top } = useStickyFit<HTMLDivElement>(100);
  const lvId = (id?: string) => (id ? /horizon-(men|women|children)$/.exec(id)?.[1] : undefined);
  const [which, setWhich] = useState(lvId(initial) ?? "men");
  /* a Horizon card's Book now asks for its Horizon here (`asked` counts the asks); the card stays the same element */
  const [answered, setAnswered] = useState(asked);
  if (asked !== answered) {
    setAnswered(asked);
    const w = lvId(initial);
    if (w && w !== which) setWhich(w);
  }
  const plan = LV_HORIZONS.find((h) => h.id === which) ?? LV_HORIZONS[0];
  const book = (thenCheckout: boolean) => {
    addHorizon(plan);
    if (thenCheckout) window.location.assign("/longevity/checkout/");
    else openVisit();
  };
  return (
    <div ref={ref} style={{ top }} className="sticky max-[1000px]:static">
      <aside id="book" aria-label="Book your Horizon" className="scroll-mt-[100px] rounded-[28px] bg-white p-7 max-[600px]:rounded-[24px] max-[600px]:p-5 max-[380px]:p-4">
        <h3 className="t-title">Book your Horizon</h3>
        <div role="radiogroup" aria-label="Which Horizon" className="mt-4 grid gap-2.5">
          {LV_HORIZONS.map((h) => {
            const on = which === h.id;
            return (
              <button key={h.id} type="button" role="radio" aria-checked={on} onClick={() => setWhich(h.id)} className={`flex min-h-[64px] items-center justify-between gap-3 rounded-[18px] border px-4 py-3 text-left transition-colors ${on ? "border-accentink bg-[#ecf7ee]" : "border-hair-strong bg-white hover:bg-[#F6FBF7]"}`}>
                <span className="min-w-0"><span className="block t-label">{h.name}</span><span className="block t-caption">{h.tags}</span></span>
                <span className="shrink-0 text-right"><span className="block t-caption line-through">{lvInr(h.list)}</span><span className="block font-15 font-semibold tabular-nums">{lvInr(h.price)}</span></span>
              </button>
            );
          })}
        </div>
        <ul className="mt-5 grid gap-2 t-secondary">
          <li className="flex gap-2.5"><Check className="mt-[3px] h-4 w-4 shrink-0 text-accentink" />150 minutes at the lounge, from 8 AM. Choose the date and arrival time at checkout.</li>
          <li className="flex gap-2.5"><Check className="mt-[3px] h-4 w-4 shrink-0 text-accentink" />Family members in the same booking, one place each.</li>
          <li className="flex gap-2.5"><Check className="mt-[3px] h-4 w-4 shrink-0 text-accentink" />Add a wellness session after your Horizon, at member price with a card.</li>
        </ul>
        <div className="mt-6 flex items-end justify-between gap-3 border-t border-hair pt-5 max-[480px]:flex-col max-[480px]:items-stretch">
          <span>
            <span className="block t-caption">Founding offer · <span className="line-through">{lvInr(plan.list)}</span></span>
            <span className="mt-1 block t-price text-[30px]">{lvInr(plan.price)}</span>
          </span>
          <button type="button" onClick={() => book(true)} className="btn-primary btn-deep min-h-12 whitespace-nowrap">Book now</button>
        </div>
        <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 t-caption">
          <button type="button" onClick={() => book(false)} className="font-medium text-accentink underline-offset-2 hover:underline">Add to your visit</button>
          <Link href="/longevity/book/#sessions" className="font-medium text-accentink underline-offset-2 hover:underline">Sessions, treatments and membership</Link>
        </p>
      </aside>
    </div>
  );
}

/* the closing band, as on the pre-launch page, with the booking card where its register button was */
function Reserve({ book = false, initial, asked }: { book?: boolean; initial?: string; asked?: number }) {
  const address = (
    <p className="t-secondary">Yoda Longevity, {LOUNGE_CONTACT.address}<br />{LOUNGE_CONTACT.phone} · {LOUNGE_CONTACT.email}</p>
  );
  return (
    <Section id="reserve" className="scroll-mt-[72px] bg-white">
      <Wrap>
        <div className={`rounded-[32px] bg-[#ecf7ee] p-[clamp(28px,5vw,80px)] max-[600px]:-mx-[var(--gutter)] max-[600px]:rounded-none max-[600px]:px-[var(--gutter)] max-[600px]:py-12 ${book ? "grid grid-cols-[minmax(0,1fr)_460px] items-start gap-[clamp(32px,5vw,88px)] max-[1000px]:grid-cols-1" : `${COLS} max-[900px]:grid-cols-1`}`}>
          {book ? (
            <>
              <div className="pt-4 max-[1000px]:pt-0">
                {/* the pre-launch site's closing call (review 45 #final-cta) */}
                <Reveal as="h2" variant="words" className="t-h2">Start with your Horizon.</Reveal>
                <p className="mt-5 max-w-[520px] t-lead">Choose your date and time online and pay once. {initial?.endsWith("children") ? "₹18,000." : initial ? "₹22,500." : "From ₹18,000."}</p>
                <div className="mt-8 border-t border-[rgba(13,56,43,.16)] pt-6">{address}</div>
              </div>
              <BookingCard initial={initial} asked={asked} />
            </>
          ) : (
            <>
              <Reveal as="h2" variant="words" className="t-h2">Start with your Horizon.</Reveal>
              <div className="max-w-[600px] pt-2 max-[900px]:pt-0">
                <p className="t-lead">Choose your date and time online and pay once. From ₹18,000.</p>
                <Link href="/longevity#book" className="btn-primary btn-deep mt-6 min-h-12 max-[600px]:w-full">Book your Horizon</Link>
                <div className="mt-8 border-t border-[rgba(13,56,43,.16)] pt-6">{address}</div>
              </div>
            </>
          )}
        </div>
      </Wrap>
    </Section>
  );
}

function Faqs() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="border-t border-hair-strong">
      {LOUNGE_FAQS.map((f, i) => {
        const on = open === i;
        return (
          <div key={f.q} className="border-b border-hair-strong">
            <h3 className="m-0">
              <button type="button" onClick={() => setOpen(on ? null : i)} aria-expanded={on} className="flex w-full items-center gap-6 py-6 text-left max-[600px]:gap-4 max-[600px]:py-5">
                <span className="t-title-sm">{f.q}</span>
                <span aria-hidden className={`ml-auto grid h-9 w-9 shrink-0 place-items-center rounded-full transition-[background-color,rotate] duration-300 ${on ? "rotate-45 bg-accentink text-white" : "bg-[#F3F6F3] text-ink"}`}>
                  <Plus className="h-4 w-4" />
                </span>
              </button>
            </h3>
            {on && <p className="max-w-[600px] pb-7 pr-14 t-body max-[600px]:pr-0">{f.a}</p>}
          </div>
        );
      })}
    </div>
  );
}

/* My Health, as on the pre-launch page: a rail of six cards, three in view, each with its app screen on a
   phone; a counter and two arrows above it. Swipes on touch screens; the counter follows the scroll. */
function MyHealthRail() {
  const track = useRef<HTMLUListElement>(null);
  const [at, setAt] = useState(0);
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let raf = 0;
    const read = () => {
      raf = 0;
      const card = el.firstElementChild as HTMLElement | null;
      if (!card) return;
      const step = card.offsetWidth + parseFloat(getComputedStyle(el).columnGap || "0");
      /* at the end of the rail the last card is in view, so the counter reads the last number */
      const end = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
      setAt(end ? LOUNGE_MYHEALTH.length - 1 : Math.max(0, Math.min(LOUNGE_MYHEALTH.length - 1, Math.round(el.scrollLeft / step))));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(read); };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => { el.removeEventListener("scroll", onScroll); if (raf) cancelAnimationFrame(raf); };
  }, []);
  const go = (dir: number) => {
    const el = track.current;
    const card = el?.firstElementChild as HTMLElement | null;
    if (!el || !card) return;
    el.scrollBy({ left: dir * (card.offsetWidth + parseFloat(getComputedStyle(el).columnGap || "0")), behavior: "smooth" });
  };
  const arrow = "grid h-12 w-12 place-items-center rounded-full border border-hair-strong bg-white text-ink transition-colors hover:bg-[#ecf7ee] disabled:cursor-not-allowed disabled:opacity-40";
  return (
    <div>
      <div className="mb-5 flex items-center justify-between gap-4">
        <span className="t-label tabular-nums" aria-live="polite">
          {String(at + 1).padStart(2, "0")} <span className="text-ink-3">/ {String(LOUNGE_MYHEALTH.length).padStart(2, "0")}</span>
        </span>
        <span className="flex gap-2">
          <button type="button" aria-label="Previous screens" disabled={at === 0} onClick={() => go(-1)} className={arrow}><ArrowRight className="h-4 w-4 rotate-180" /></button>
          <button type="button" aria-label="Next screens" disabled={at >= LOUNGE_MYHEALTH.length - 1} onClick={() => go(1)} className={arrow}><ArrowRight className="h-4 w-4" /></button>
        </span>
      </div>
      <ul ref={track} data-lenis-prevent-horizontal data-mh-track className="-mx-[var(--gutter)] flex snap-x snap-mandatory gap-[var(--grid-gap)] overflow-x-auto scroll-px-[var(--gutter)] px-[var(--gutter)] [--mh-cols:3] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden max-[1000px]:[--mh-cols:2] max-[600px]:[--mh-cols:1.14]">
        {LOUNGE_MYHEALTH.map((f) => (
          <li key={f.title} className="flex shrink-0 snap-start flex-col overflow-hidden rounded-[28px] bg-white max-[600px]:rounded-[24px]" style={{ flexBasis: "calc((100% - (var(--mh-cols) - 1) * var(--grid-gap)) / var(--mh-cols))" }}>
            <div className="min-h-[136px] p-8 pb-0 max-[600px]:p-6 max-[600px]:pb-0">
              <h3 className="t-title">{f.title}</h3>
              <p className="mt-2.5 t-body">{f.line}</p>
            </div>
            <img src={f.image} alt={f.alt} width={874} height={820} loading="lazy" decoding="async" className="mt-auto block h-auto w-full" />
          </li>
        ))}
      </ul>
      <p className="mt-8 max-w-[600px] t-body">{LOUNGE_MYHEALTH_NOTE}</p>
    </div>
  );
}

/* Care, as on the pre-launch page: a large photograph beside three tabs; the tab turns by itself in view
   until a visitor picks one */
function CareTabs() {
  const box = useRef<HTMLDivElement>(null);
  const [tab, setTab] = useState(0);
  const [picked, setPicked] = useState(false);
  useEffect(() => {
    const el = box.current;
    if (!el || picked || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let onScreen = false;
    const io = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; }, { threshold: 0.4 });
    io.observe(el);
    const t = window.setInterval(() => { if (onScreen && !document.hidden) setTab((n) => (n + 1) % LOUNGE_CARE.length); }, 5200);
    return () => { window.clearInterval(t); io.disconnect(); };
  }, [picked]);
  const care = LOUNGE_CARE[tab];
  const services = LOUNGE_CARE_SERVICES.filter((sv) => sv.category === care.name);
  /* Sudhakar (18 Nov call): each tab shows its own services. Pointing at a therapy, or tabbing to it, shows
     that therapy's photograph in the frame; leaving goes back to the tab's own. Only looked-at photographs
     are loaded. */
  const [shown, setShown] = useState<string | null>(null);
  const [seen, setSeen] = useState<readonly string[]>([]);
  const show = (key: string | null) => {
    setShown(key);
    if (key) { setPicked(true); setSeen((v) => (v.includes(key) ? v : [...v, key])); }
  };
  /* left and right move between the tabs, as a tab list should */
  const onTabKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    const to = e.key === "Home" ? 0 : e.key === "End" ? LOUNGE_CARE.length - 1 : step ? (tab + step + LOUNGE_CARE.length) % LOUNGE_CARE.length : -1;
    if (to < 0) return;
    e.preventDefault();
    setTab(to);
    setPicked(true);
    setShown(null);
    e.currentTarget.querySelectorAll<HTMLButtonElement>("[role=tab]")[to]?.focus();
  };
  return (
    <div ref={box} className="grid grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] items-center gap-[clamp(32px,5vw,96px)] max-[900px]:grid-cols-1">
      <div className="relative aspect-[5/4] overflow-hidden rounded-[32px] bg-[#F3F6F3] max-[600px]:rounded-[24px]">
        {LOUNGE_CARE.map((c, i) => {
          const ph = LOUNGE_CARE_IMAGES[c.name][0];
          return <img key={c.name} src={ph.image.replace(".webp", "-large.webp")} alt={i === tab && !shown ? ph.alt : ""} loading="lazy" decoding="async" className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${i === tab ? "opacity-100" : "opacity-0"}`} />;
        })}
        {seen.map((key) => (
          <img key={key} data-care-shot={key} src={therapyImage(key)} alt={key === shown ? LOUNGE_THERAPY_ALT[key] ?? "" : ""} decoding="async" className={`absolute inset-0 h-full w-full object-cover object-[50%_38%] transition-opacity duration-500 ${key === shown ? "opacity-100" : "opacity-0"}`} />
        ))}
        {shown && <span className="absolute bottom-4 left-4 rounded-full bg-white/92 px-3.5 py-1.5 font-14 font-medium text-ink backdrop-blur max-[600px]:bottom-3 max-[600px]:left-3">{therapyByKey(shown)?.title}</span>}
      </div>
      <div>
        <div role="tablist" aria-label="Care" onKeyDown={onTabKey} className="flex gap-x-7 border-b border-hair-strong max-[600px]:gap-x-4 max-[400px]:gap-x-3 max-[340px]:flex-wrap">
          {LOUNGE_CARE.map((c, i) => {
            const on = i === tab;
            return (
              <button key={c.name} type="button" role="tab" aria-selected={on} tabIndex={on ? 0 : -1} data-care-tab={c.name} onClick={() => { setTab(i); setPicked(true); setShown(null); }} className={`relative min-h-11 whitespace-nowrap pb-3 font-15 font-medium transition-colors max-[600px]:font-14 max-[400px]:text-[13px] ${on ? "text-ink" : "text-ink-3 hover:text-ink"}`}>
                {c.name}
                {on && <span aria-hidden className="absolute inset-x-0 -bottom-px h-[3px] rounded-full bg-brand" />}
              </button>
            );
          })}
        </div>
        <div role="tabpanel" key={care.name} className="pt-8" style={{ animation: "lounge-hero-fade 500ms ease both" }}>
          <h3 className="t-h3">{care.name}</h3>
          <p className="mt-3 t-lead">{care.line}</p>
          <ul className="mt-6 flex flex-wrap gap-2">
            {services.map((sv) => (
              <li key={sv.key}>
                <Link href={`/longevity/care#${sv.key}`} data-care-chip={sv.key} onPointerEnter={(e) => { if (e.pointerType === "mouse") show(sv.key); }} onPointerLeave={(e) => { if (e.pointerType === "mouse") show(null); }} onFocus={() => show(sv.key)} onBlur={() => show(null)} className="inline-flex min-h-11 items-center rounded-full bg-white px-4 font-14 font-medium text-ink transition-colors hover:bg-[#ecf7ee]">{sv.short}</Link>
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link href={LOUNGE_CARE_BOOK[care.name]?.href ?? "/longevity/book/#sessions"} className="btn-primary btn-deep min-h-12">{LOUNGE_CARE_BOOK[care.name]?.label ?? "Book a session"}</Link>
            <Link href={`/longevity/care#${idOf(care.name)}`} className={LINK}>See {care.name.toLowerCase()} care <ArrowRight className="h-4 w-4" /></Link>
          </div>
        </div>
      </div>
    </div>
  );
}

/* the assessment page's areas: all of them on the page, one after another, with an index that stays beside
   them and follows the scroll (the pre-launch layout). On phones the index is a row of chips. */
function AreasStack({ areas, horizon, images }: { areas: readonly LoungeArea[]; horizon?: string; images?: Record<string, { image: string; alt: string }> }) {
  const [at, setAt] = useState(areas[0].key);
  useEffect(() => {
    const els = areas.map((a) => document.getElementById(`area-${a.key}`)).filter((el): el is HTMLElement => Boolean(el));
    const io = new IntersectionObserver(
      (entries) => {
        const seen = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (seen) setAt(seen.target.id.replace("area-", ""));
      },
      { rootMargin: "-25% 0px -60% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [areas]);
  return (
    <div className="grid grid-cols-[230px_minmax(0,1fr)] items-start gap-[clamp(28px,5vw,96px)] max-[1000px]:grid-cols-1">
      <nav aria-label="Assessment areas" data-lenis-prevent-horizontal className="sticky top-[100px] grid max-[1000px]:static max-[1000px]:-mx-[var(--gutter)] max-[1000px]:flex max-[1000px]:gap-2 max-[1000px]:overflow-x-auto max-[1000px]:px-[var(--gutter)] max-[1000px]:[scrollbar-width:none] max-[1000px]:[&::-webkit-scrollbar]:hidden">
        {areas.map((a, i) => {
          const on = a.key === at;
          return (
            <a
              key={a.key}
              href={`#area-${a.key}`}
              aria-current={on ? "true" : undefined}
              data-area-link={a.key}
              className={`flex min-h-12 items-center gap-4 border-l-2 pl-4 font-15 font-medium transition-colors max-[1000px]:min-h-11 max-[1000px]:shrink-0 max-[1000px]:whitespace-nowrap max-[1000px]:rounded-full max-[1000px]:border max-[1000px]:px-5 ${
                on ? "border-brand text-ink max-[1000px]:border-brand/55 max-[1000px]:bg-[#ecf7ee]" : "border-hair-strong text-ink-3 hover:text-ink max-[1000px]:bg-white"
              }`}
            >
              <span className="w-5 tabular-nums text-[13px] font-semibold max-[1000px]:hidden">{String(i + 1).padStart(2, "0")}</span>
              {a.tab}
            </a>
          );
        })}
      </nav>
      <div className="grid gap-[clamp(56px,7vw,112px)]">
        {areas.map((area) => {
          const photo = images?.[area.key] ?? area;
          const groups = area.groups.filter((g) => !g.only || !horizon || g.only === horizon);
          return (
            <article key={area.key} id={`area-${area.key}`} className="scroll-mt-[100px]">
              <img src={photo.image} alt={photo.alt} loading="lazy" decoding="async" className={`${PHOTO} aspect-[3/1] max-[600px]:aspect-[2/1]`} />
              <h3 className="mt-8 t-h3 max-[600px]:mt-6">{area.title}</h3>
              <p className="mt-3 max-w-[600px] t-lead">{area.line}</p>
              <div className="mt-8 grid grid-cols-3 gap-x-10 border-t border-hair-strong max-[1200px]:grid-cols-2 max-[600px]:grid-cols-1">
                {groups.map((g) => (
                  <div key={g.title} className="border-b border-hair py-6">
                    <h4 className="t-title-sm">{g.title}</h4>
                    {g.only && <span className="mt-2 inline-flex rounded-full bg-brand/12 px-2.5 py-1 t-chip text-accentink">{g.only}</span>}
                    <ul className="mt-3 grid gap-2">
                      {g.items.map((it) => (
                        <li key={it} className="t-secondary">{it}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              <div className="mt-6 grid max-w-[600px] gap-2">
                {area.notes.map((n) => (typeof n === "string" ? n : !horizon || n.only === horizon ? n.text : null)).filter((n): n is string => Boolean(n)).map((n) => (
                  <p key={n} className="t-caption">{n}</p>
                ))}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

/* one optional test: photograph, name, line, what it reads. Open (no box) on wide screens, a row with a small
   photograph on phones. A test with its own page is one link, with an arrow beside the name. */
function OptionalCard({ name, line, tag, href, wide }: { name: string; line: string; tag: string; href?: string; wide: boolean }) {
  const body = (
    <>
      <img src={LOUNGE_OPTIONAL_IMAGES[name]} alt="" loading="lazy" decoding="async" className={`aspect-[4/3] w-full rounded-[20px] object-cover object-[center_30%] max-[700px]:aspect-square max-[700px]:rounded-[16px] ${wide ? "min-[701px]:max-[1199px]:aspect-[2/1]" : ""}`} />
      <span className="flex flex-1 flex-col pt-5 max-[700px]:pt-0">
        <h3 className="flex items-center gap-2 t-title">
          {name}
          {href && <ArrowRight className="h-4 w-4 shrink-0 text-accentink transition-transform duration-300 group-hover:translate-x-1" />}
        </h3>
        <span className="mt-2 block t-secondary">{line}</span>
        <span className="mt-auto block pt-4 t-caption">{tag}</span>
      </span>
    </>
  );
  const box = "group flex h-full flex-col max-[700px]:grid max-[700px]:grid-cols-[96px_minmax(0,1fr)] max-[700px]:items-start max-[700px]:gap-x-4";
  return href ? <a href={href} aria-label={`See ${name}`} className={box}>{body}</a> : <div className={box}>{body}</div>;
}

/* ---------- /lounge: the pre-launch home page's sections, in its order and its layouts ---------- */
export function LoungeHome() {
  const dna = LOUNGE_OPTIONAL[0];
  /* every Book button leads to the booking card: Horizon, then session, then the checkout for details and
     payment. A Horizon card's button arrives there with that Horizon already picked. */
  const [choice, setChoice] = useState<{ id: string; asked: number } | undefined>(undefined);
  return (
    <>
      <BandHero title="A place where time and ageing slow down." facts={LOUNGE_FACTS.map((f) => ({ title: f.title }))}>
        <p className="t-lead">Know your biological age, and the full picture behind it. CT imaging, heart and fitness tests and a full lab panel, all read by one physician in about 150 minutes.</p>
        {/* Sudhakar, 25 Nov: show the Horizon price on the main page. Founding offer, as on the pre-launch site. */}
        <p className="mt-5 flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <span className="t-price text-[26px]">₹22,500</span>
          <span className="t-price-was">₹25,000</span>
          <span className="t-body text-ink-2">founding offer for adults · ₹18,000 for children</span>
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          <a href="#book" className="btn-primary btn-deep min-h-12 max-[600px]:w-full">Book your Horizon</a>
          <a href="#assessment" className={LINK}>View the Horizon Assessment <ArrowRight className="h-4 w-4" /></a>
        </div>
      </BandHero>
      <LoungeTabs />

      {/* 1. The Horizon Assessment: the three Horizons as tall portraits */}
      <Section id="assessment" className="scroll-mt-[72px] bg-white">
        <Wrap>
          <SplitHead title="The Horizon Assessment." sub="Know your health today. Shape the years ahead.">
            150 minutes, and you know where your body stands. We check nine areas, from a CT scan to your eyes and skin. Then one physician reads every result with you, including your biological age, and tells you what to focus on next.
          </SplitHead>
          <div id="horizons" className="grid scroll-mt-[100px] grid-cols-3 gap-[var(--grid-gap)] max-[720px]:grid-cols-1 max-[720px]:gap-y-10">
            {HORIZON_PLANS.map((h, i) => {
              const item = h.id ? catalogById(h.id) : undefined;
              const page = HORIZON_PAGES.find((p) => p.plan.name === h.name);
              return (
                <Reveal key={h.name} delay={i * 90}>
                  <article className="flex h-full flex-col">
                    <Link href={`/longevity/${slugOf(h.name)}`} aria-label={`Explore ${h.name}`} className="group relative block aspect-[4/5] overflow-hidden rounded-[28px] bg-[#d9d2cb] max-[1000px]:rounded-[24px] max-[720px]:aspect-[5/4]">
                      <picture>
                        <source media="(max-width: 1000px)" srcSet={page?.card} />
                        <img src={page?.tall} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-[900ms] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.04]" />
                      </picture>
                      <span className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-3 rounded-[20px] bg-white/[.86] px-5 py-4 backdrop-blur-[14px] min-[721px]:max-[1100px]:inset-x-2 min-[721px]:max-[1100px]:bottom-2 min-[721px]:max-[1100px]:rounded-[16px] min-[721px]:max-[1100px]:px-3.5 min-[721px]:max-[1100px]:py-3">
                        <span className="min-w-0">
                          <span className="block t-title-lg min-[721px]:max-[1100px]:text-[17px]">{h.name}</span>
                          <span className="mt-1 block t-caption text-ink-2">{h.areas}</span>
                        </span>
                        <span aria-hidden className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-accentink text-white transition-transform duration-300 group-hover:translate-x-1 min-[721px]:max-[1100px]:hidden"><ArrowRight className="h-4 w-4" /></span>
                      </span>
                    </Link>
                    <p className="mt-5 t-body">{h.card}</p>
                    <div className="mt-auto flex min-h-[72px] flex-wrap items-end justify-between gap-3 pt-5">
                      {item ? (
                        <>
                          <span>
                            <span className="block t-price-was">{wasStr(item, "India")}</span>
                            <span className="mt-1.5 block t-price text-[28px]">{priceStr(item, "India")}</span>
                          </span>
                          <a href="#book" onClick={() => setChoice((c) => ({ id: h.id, asked: (c?.asked ?? 0) + 1 }))} className="btn-primary btn-deep min-h-12">Book now</a>
                        </>
                      ) : (
                        <>
                          {h.priceIN && (
                            <span>
                              <span className="block t-price-was">₹{h.priceIN.was.toLocaleString("en-IN")}</span>
                              <span className="mt-1.5 block t-price text-[28px]">₹{h.priceIN.now.toLocaleString("en-IN")}</span>
                            </span>
                          )}
                          <span className="inline-flex rounded-full bg-[#F3F6F3] px-4 py-2 t-label">{h.soon}</span>
                        </>
                      )}
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </Wrap>
      </Section>

      {/* 2. How your visit works: numbered rows */}
      <Section id="visit" className="scroll-mt-[72px]">
        <Wrap>
          <div className={`${COLS} max-[900px]:grid-cols-1`}>
            <div className="sticky top-[120px] max-[900px]:static">
              <Reveal as="h2" variant="words" className="t-h2">How your visit works.</Reveal>
            </div>
            <ol className="border-t border-hair-strong">
              {LOUNGE_STEPS.map((st, i) => (
                <li key={st.title} className="grid grid-cols-[32px_minmax(0,200px)_minmax(0,1fr)] items-baseline gap-x-6 gap-y-2 border-b border-hair py-7 max-[1280px]:grid-cols-[32px_minmax(0,1fr)] max-[600px]:gap-x-3 max-[600px]:py-6">
                  <span className="t-chip tabular-nums text-accentink">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="t-title">{st.title}</h3>
                  <p className="t-body max-[1280px]:col-start-2">{st.copy}</p>
                </li>
              ))}
            </ol>
          </div>

          {/* What you leave with (pre-launch home, after the visit steps) */}
          <div className={`${COLS} mt-[clamp(64px,8vw,120px)] max-[900px]:grid-cols-1`}>
            <Reveal as="h2" variant="words" className="t-h2">What you leave with.</Reveal>
            <div>
              <p className="t-lead">{LOUNGE_LEAVE.lead}</p>
              <p className="mt-4 t-body">{LOUNGE_LEAVE.line}</p>
              <ul className="mt-7 grid grid-cols-3 border-y border-hair-strong max-[700px]:grid-cols-1">
                {LOUNGE_LEAVE.facts.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 py-5 pr-4 t-title max-[700px]:border-b max-[700px]:border-hair max-[700px]:last:border-b-0"><Check className="mt-1.5 h-4 w-4 shrink-0 text-accentink" />{f}</li>
                ))}
              </ul>
              <a href="#book" className="btn-primary btn-deep mt-8 min-h-12">Book your Horizon</a>
            </div>
          </div>
        </Wrap>
      </Section>

      {/* 3. The horizon within: one wide banner, then a row of five */}
      <Section id="optional" className="bg-white">
        <Wrap>
          <SplitHead title="The horizon within.">Your genes add one more layer to the picture. These tests are optional and priced separately; results reach you after your visit.</SplitHead>
          <Reveal>
            <a href={dna.href} className="group relative block overflow-hidden rounded-[32px] bg-[#e9dfd3] max-[700px]:overflow-visible max-[700px]:rounded-none max-[700px]:bg-transparent">
              <img src="/lounge/optional/dna-wide.webp" alt="" loading="lazy" decoding="async" className="aspect-[21/8] w-full object-cover transition-transform duration-[900ms] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.03] max-[700px]:aspect-[4/3] max-[700px]:rounded-[24px] max-[700px]:object-[92%_center] max-[700px]:group-hover:scale-100" />
              <span className="absolute inset-y-0 left-0 flex w-[min(520px,56%)] flex-col justify-center p-[clamp(24px,4.5vw,72px)] max-[700px]:static max-[700px]:w-full max-[700px]:p-0 max-[700px]:pt-5">
                <span className="t-h3">{dna.name}</span>
                <span className="mt-3 t-body text-ink">{dna.line}</span>
                <span className={`${LINK} mt-3`}>See DNA Decoder <ArrowRight className="h-4 w-4" /></span>
              </span>
            </a>
          </Reveal>
          <ul className="mt-[clamp(28px,3vw,48px)] grid grid-cols-5 gap-x-[var(--grid-gap)] gap-y-10 max-[1199px]:grid-cols-6 max-[700px]:mt-3 max-[700px]:grid-cols-1 max-[700px]:gap-y-0">
            {LOUNGE_OPTIONAL.slice(1).map((t, i) => (
              <li key={t.name} className={`${i < 3 ? "max-[1199px]:col-span-2" : "max-[1199px]:col-span-3"} max-[700px]:col-span-1 max-[700px]:border-b max-[700px]:border-hair max-[700px]:py-6`}>
                <Reveal delay={i * 70} className="h-full">
                  <OptionalCard name={t.name} line={t.line} tag={t.tag} href={t.href} wide={i >= 3} />
                </Reveal>
              </li>
            ))}
          </ul>
        </Wrap>
      </Section>

      {/* 4. Care that follows the findings: a large photograph beside three tabs */}
      <Section id="care">
        <Wrap>
          <SplitHead title="Care that follows the findings.">Your physician recommends what comes next, based on what the assessment shows.</SplitHead>
          <CareTabs />
        </Wrap>
      </Section>

      {/* 5. Programmes: four cards */}
      <Section id="programmes" className="bg-white">
        <Wrap>
          <SplitHead title="Your Horizon. Your next 90 days.">For goals that need more than one visit: a personal plan, clinical follow-up and regular reviews with your physician.</SplitHead>
          <ul className="grid grid-cols-4 gap-[var(--grid-gap)] max-[1100px]:grid-cols-2 max-[520px]:grid-cols-1">
            {LOUNGE_PROGRAMMES.map((p, i) => (
              <li key={p.name}>
                <Reveal delay={i * 70} className="h-full">
                  <Link href={`/longevity/programmes#${idOf(p.name)}`} className="group flex h-full min-h-[208px] flex-col rounded-[24px] bg-[#F3F6F3] p-7 transition-colors hover:bg-[#ecf7ee] max-[520px]:min-h-0 max-[520px]:p-6">
                    <span className="t-title">{p.name}</span>
                    <span className="mt-2.5 t-body">{p.line}</span>
                    <span className="mt-auto inline-flex items-center gap-1.5 pt-6 t-label text-accentink max-[520px]:pt-4">View details <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" /></span>
                  </Link>
                </Reveal>
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
            <div className="flex flex-wrap items-center gap-x-8 gap-y-2.5">
              {LOUNGE_PROGRAMME_PARTS.map((p) => (
                <span key={p} className="inline-flex items-center gap-2 t-label"><Check className="h-4 w-4 text-accentink" />{p}</span>
              ))}
            </div>
            <p className="t-caption">Programmes are separate from the Horizon Assessment.</p>
          </div>
          <div className="mt-8">
            <Link href="/longevity/book/#clinical" className="btn-primary btn-deep min-h-12">Book a consultation</Link>
          </div>
        </Wrap>
      </Section>

      {/* 6. Membership (the pre-launch home since 8 Dec: "clean, less text, premium"): the booking page's three cards,
         each opening its Membership tab. Prices and terms are lib/longevity/data.ts CARDS, the booking's own. The sections
         after it swap their grounds so white and grey still alternate. */}
      <Section id="membership" className="scroll-mt-[72px]">
        <Wrap>
          <SplitHead title="One card. A year of Yoda.">Half the fee on wellness sessions and half price on food, all year.</SplitHead>
          <ul className="grid grid-cols-3 gap-[var(--grid-gap)] [perspective:1200px] max-[900px]:grid-cols-1">
            {CARDS.map((k, i) => (
              <li key={k.id}>
                <Reveal delay={i * 70} className="h-full">
                  <Link href="/longevity/book/#membership" {...cardTilt} aria-label={`${k.name} card, ${k.who.toLowerCase()}, ${lvInr(k.price)} a year`} className="group flex h-full flex-col rounded-[28px] bg-white p-[var(--card-pad)] ring-1 ring-hair-strong transition-shadow hover:shadow-[0_18px_40px_-24px_rgba(13,56,43,.45)]">
                    <PCard id={k.id} name={k.name} />
                    <span className="mt-6 flex items-baseline justify-between gap-3">
                      <span className="t-title">{k.name}</span>
                      <span className="t-price text-[24px]">{lvInr(k.price)}</span>
                    </span>
                    <span className="mt-1 flex items-center justify-between gap-3">
                      <span className="t-secondary">{k.who}</span>
                      <span className="inline-flex items-center gap-1.5 t-label text-accentink">Choose <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" /></span>
                    </span>
                  </Link>
                </Reveal>
              </li>
            ))}
          </ul>
          <p className="mt-6 t-caption">One year · GST may apply · Horizon assessments not included</p>
        </Wrap>
      </Section>

      {/* 7. My Health: the pre-launch rail of app screens */}
      <Section id="myhealth" className="bg-white">
        <Wrap>
          <SplitHead title="Your health, in one record." action={<a href="/myhealth" className={LINK}>Explore My Health <ArrowRight className="h-4 w-4" /></a>}>
            Everything from your assessment, and everything after it, sits in the My Health app.
          </SplitHead>
          <MyHealthRail />
        </Wrap>
      </Section>

      {/* 8. About: the heading on the left, the three statements stacked on the right */}
      <Section id="about">
        <Wrap>
          <div className={`${COLS} max-[900px]:grid-cols-1`}>
            <div className="sticky top-[120px] max-[900px]:static">
              <Reveal as="h2" variant="words" className="t-h2">About Yoda Longevity.</Reveal>
            </div>
            <ul className="border-t border-hair-strong">
              {LOUNGE_ABOUT.map((a) => (
                <li key={a.title} className="grid grid-cols-[minmax(0,160px)_minmax(0,1fr)] items-baseline gap-x-6 gap-y-2 border-b border-hair py-7 max-[700px]:grid-cols-1 max-[600px]:py-6">
                  <h3 className="t-label text-accentink">{a.label}</h3>
                  <div>
                    <p className="t-title">{a.title}</p>
                    <p className="mt-2.5 max-w-[520px] t-body">{a.line}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </Wrap>
      </Section>

      {/* 9. Questions */}
      <Section id="questions" className="bg-white">
        <Wrap>
          <div className={`${COLS} max-[900px]:grid-cols-1`}>
            <div className="sticky top-[120px] max-[900px]:static">
              <Reveal as="h2" variant="words" className="t-h2">Questions.</Reveal>
            </div>
            <Faqs />
          </div>
        </Wrap>
      </Section>

      {/* 10. Reserve your place: the booking */}
      <Reserve book initial={choice?.id} asked={choice?.asked} />
    </>
  );
}

/* ---------- /lounge/horizon-men | horizon-women | horizon-children: the pre-launch assessment page ---------- */
export function LoungeHorizon({ page }: { page: HorizonPage }) {
  const { plan } = page;
  const item = plan.id ? catalogById(plan.id) : undefined;
  const child = plan.name === "Horizon for Children";
  return (
    <>
      <BandHero photo={{ wide: page.image, tall: page.card, alt: page.alt, position: "lg-hero-model" }} title={`${plan.name}.`} facts={page.facts}>
        <p className="t-lead">{page.lead}</p>
        {item ? (
          <div className="mt-6 flex flex-wrap items-end gap-x-6 gap-y-4">
            <span>
              <span className="block t-caption">Founding offer · Regular price <span className="line-through">{wasStr(item, "India")}</span></span>
              <span className="mt-1 block t-price text-[32px]">{priceStr(item, "India")}</span>
            </span>
            <a href="#book" className="btn-primary btn-deep min-h-12 max-[600px]:w-full">Book now</a>
          </div>
        ) : (
          <span className="mt-6 inline-flex rounded-full bg-[#F3F6F3] px-4 py-2 t-label">{plan.soon}</span>
        )}
      </BandHero>
      <LoungeTabs />

      {/* Your assessment: this Horizon and its focus */}
      <Section className="bg-white">
        <Wrap>
          <SplitHead title="Your assessment.">
            {child ? "Seven assessment areas, guided by your child’s clinical needs. Every completed report is reviewed with you." : "Nine areas in one visit: scans, blood tests, fitness and specialist checks. Then one physician reads it all together."}
          </SplitHead>
          <div className="grid grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-[var(--grid-gap)] max-[900px]:grid-cols-1">
            <div className="rounded-[28px] bg-[#F3F6F3] p-9 max-[600px]:rounded-[24px] max-[600px]:p-6">
              <h3 className="t-title">{plan.name}</h3>
              <p className="mt-2.5 t-body">{plan.line}</p>
              <p className="mt-5 t-label">{item ? `Founding offer ${priceStr(item, "India")} · Regular price ${wasStr(item, "India")}` : plan.soon}</p>
              {page.intro?.map((p) => (
                <p key={p} className="mt-4 t-secondary">{p}</p>
              ))}
            </div>
            <div className="rounded-[28px] bg-[#F3F6F3] p-9 max-[600px]:rounded-[24px] max-[600px]:p-6">
              <h3 className="t-title">Assessment focus</h3>
              <Ticks items={plan.focus} className="mt-4" />
              {page.health && (
                <>
                  <h3 className="mt-7 border-t border-[rgba(13,56,43,.14)] pt-7 t-title">{page.health.title}</h3>
                  <ul className="mt-2 grid grid-cols-2 gap-x-8 max-[600px]:grid-cols-1">
                    {page.health.rows.map((r) => (
                      <li key={r.title} className="py-3">
                        <span className="block t-label">{r.title}</span>
                        <span className="mt-1 block t-secondary">{r.line}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 t-caption">{page.health.note}</p>
                </>
              )}
            </div>
          </div>
        </Wrap>
      </Section>

      {/* Inside your assessment: every area and every check */}
      <Section id="inside" className="scroll-mt-[72px]">
        <Wrap>
          <SplitHead title="Inside your assessment.">Explore each assessment and what it covers.</SplitHead>
          <AreasStack areas={child ? CHILD_AREAS : LOUNGE_AREAS} horizon={child ? undefined : plan.name} images={page.areaImages} />
          <p className="mt-12 border-t border-hair-strong pt-6 t-caption">{LOUNGE_AREAS_NOTE}</p>
        </Wrap>
      </Section>

      {/* From results to a plan */}
      <Section className="bg-white">
        <Wrap>
          <SplitHead title="From results to a plan." action={<a href="/myhealth" className={LINK}>Explore My Health <ArrowRight className="h-4 w-4" /></a>}>
            Your results, priorities and next steps in My Health. Access reports and follow-up, and track your health over time.
          </SplitHead>
        </Wrap>
      </Section>

      <Reserve book initial={plan.id || undefined} />
    </>
  );
}

/* ---------- /lounge/care: every care service, with what the pre-launch site shows on opening it ---------- */

/* Add to my visit: a therapy goes on the booking as a request (lib/lounge.ts). The site's outline button;
   once added it holds the selected tint the checkout rows use. */
function AddTherapy({ id, title }: { id: string; title: string }) {
  const { keys, toggle } = useLoungeTherapies();
  const on = keys.includes(id);
  return (
    <button type="button" aria-pressed={on} data-add-therapy={id} aria-label={on ? `${title}: added to your visit. Remove` : `Add ${title} to my visit`} onClick={() => toggle(id)} className={`btn-secondary min-h-11 gap-1.5 px-5 font-14 ${on ? "!border-brand/40 !bg-brand/10 !text-accentink" : ""}`}>
      {on ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
      {on ? "Added to your visit" : "Add to my visit"}
    </button>
  );
}

/* the therapies added so far, held at the foot of the screen with the way on to the booking */
function TherapyBar() {
  const { keys, clear } = useLoungeTherapies();
  if (keys.length === 0) return null;
  const names = keys.map((k) => therapyByKey(k)?.title ?? "").filter(Boolean);
  return (
    <div data-therapy-bar role="region" aria-label="Therapies added to your visit" className="pointer-events-none fixed inset-x-0 bottom-5 z-[40] flex justify-center px-[var(--gutter)] max-[700px]:bottom-3 max-[700px]:justify-start max-[700px]:pr-[84px]">
      <div className="pointer-events-auto flex max-w-full items-center gap-4 rounded-full border border-hair-strong bg-white/96 py-2 pl-6 pr-2 shadow-[0_12px_40px_rgba(13,56,43,.16)] backdrop-blur max-[700px]:gap-3 max-[700px]:pl-4">
        <p className="min-w-0 font-14 text-ink">
          <span className="whitespace-nowrap font-semibold">{keys.length} {keys.length === 1 ? "therapy" : "therapies"} added</span>
          <span className="ml-2 text-ink-2 max-[1000px]:hidden">{names.slice(0, 2).join(", ")}{names.length > 2 ? ` and ${names.length - 2} more` : ""}</span>
        </p>
        <button type="button" onClick={clear} className="min-h-11 shrink-0 px-1 font-14 font-medium text-ink-2 transition-colors hover:text-ink max-[480px]:hidden">Clear</button>
        <Link href="/longevity#book" className="btn-primary btn-deep min-h-11 shrink-0 whitespace-nowrap px-5 font-14">Book your Horizon</Link>
      </div>
    </div>
  );
}

export function LoungeCarePage() {
  /* the details drawer: the last therapy stays in it while it slides shut */
  const [detail, setDetail] = useState<string | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const openDetail = (key: string) => { setDetail(key); setDetailOpen(true); };
  return (
    <>
      <BandHero photo={{ wide: "/lounge/hero/svc-hbot.webp", tall: "/lounge/hero/svc-hbot-portrait.webp", alt: "The hyperbaric oxygen pod at Yoda Longevity" }} title="Care that follows the findings." facts={LOUNGE_CARE.map((c) => ({ title: c.name, note: c.line }))}>
        <p className="t-lead">Your physician recommends what comes next, based on what the assessment shows.</p>
        <Link href="/longevity#book" className="btn-primary btn-deep mt-6 min-h-12 max-[600px]:w-full">Book your Horizon</Link>
      </BandHero>
      <LoungeTabs />

      {LOUNGE_CARE.map((c, i) => {
        const services = LOUNGE_CARE_SERVICES.filter((sv) => sv.category === c.name);
        return (
          <Section key={c.name} id={idOf(c.name)} className={`scroll-mt-[72px] ${i % 2 === 0 ? "bg-white" : ""}`}>
            <Wrap>
              <div className={`${COLS} max-[1000px]:grid-cols-1`}>
                <div className="sticky top-[100px] max-[1000px]:static">
                  <Reveal as="h2" variant="words" className="t-h2">{c.name}</Reveal>
                  <p className="mt-5 t-lead">{c.line}</p>
                  {/* the section's therapies, as a short index beside them */}
                  <ul className="mt-7 grid border-t border-hair-strong max-[1000px]:hidden">
                    {services.map((sv) => (
                      <li key={sv.key} className="border-b border-hair">
                        <a href={`#${sv.key}`} className="flex min-h-11 items-center justify-between gap-4 py-2.5 t-label transition-colors hover:text-accentink">
                          {sv.title}
                          <ArrowRight className="h-4 w-4 shrink-0 text-ink-3" />
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
                <ul className="border-t border-hair-strong">
                  {services.map((sv) => (
                    <li key={sv.key} id={sv.key} data-therapy-row={sv.key} className="grid scroll-mt-[100px] grid-cols-[clamp(150px,15vw,208px)_minmax(0,1fr)] gap-x-[clamp(20px,2.4vw,36px)] gap-y-5 border-b border-hair py-8 max-[700px]:grid-cols-[104px_minmax(0,1fr)] max-[700px]:gap-x-4 max-[700px]:py-6">
                      <button type="button" tabIndex={-1} aria-hidden onClick={() => openDetail(sv.key)} className="row-span-2 self-start overflow-hidden rounded-[20px] bg-[#F3F6F3] max-[700px]:row-span-1 max-[700px]:rounded-[16px]">
                        <img src={therapyImage(sv.key)} alt={LOUNGE_THERAPY_ALT[sv.key] ?? ""} width={960} height={1200} loading="lazy" decoding="async" className="aspect-[4/5] w-full object-cover transition-transform duration-500 hover:scale-[1.03]" />
                      </button>
                      <div className="min-w-0 max-[700px]:self-center">
                        <h3 className="t-title">{sv.title}</h3>
                        <p data-therapy-price className="mt-1.5 flex flex-wrap items-baseline gap-x-2 t-label">
                          <span className="font-semibold tabular-nums text-ink">{therapyFrom(sv.key)}</span>
                          {therapyTime(sv.key) && <span className="font-normal text-ink-3">· {therapyTime(sv.key)}</span>}
                        </p>
                        <p className="mt-2.5 max-w-[600px] t-body">{sv.description}</p>
                      </div>
                      <div className="min-w-0 max-[700px]:col-span-2">
                        <Ticks items={sv.includes} className="grid-cols-2 gap-x-8 max-[1200px]:grid-cols-1" />
                        {sv.note && <p className="mt-4 t-caption">{sv.note}</p>}
                        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
                          <AddTherapy id={sv.key} title={sv.title} />
                          <button type="button" data-therapy-details={sv.key} onClick={() => openDetail(sv.key)} className={LINK}>View details <ArrowRight className="h-4 w-4" /></button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </Wrap>
          </Section>
        );
      })}

      <Section className="!pt-0">
        <Wrap>
          <p className="max-w-[760px] t-secondary">{THERAPY_NOTE}</p>
        </Wrap>
      </Section>

      <Reserve />
      <TherapyBar />
      <TherapyDrawer id={detail} open={detailOpen} onClose={() => setDetailOpen(false)} />
    </>
  );
}

/* ---------- /lounge/programmes: the four programmes, with what the pre-launch site shows on "View details" ---------- */
export function LoungeProgrammesPage() {
  return (
    <>
      <BandHero photo={{ wide: "/lounge/hero/lounge-lowangle.webp", tall: "/lounge/hero/lounge-lowangle-portrait.webp", alt: "A guest resting in the lounge at Yoda Longevity" }} title="Your Horizon. Your next 90 days." facts={LOUNGE_PROGRAMME_PARTS.map((p) => ({ title: p }))}>
        <p className="t-lead">For goals that need more than one visit: a personal plan, clinical follow-up and regular reviews with your physician.</p>
        <Link href="/longevity#book" className="btn-primary btn-deep mt-6 min-h-12 max-[600px]:w-full">Book your Horizon</Link>
      </BandHero>
      <LoungeTabs />

      <Section className="bg-white">
        <Wrap>
          <ul className="grid gap-[var(--grid-gap)]">
            {LOUNGE_PROGRAMMES.map((p) => {
              const d = LOUNGE_PROGRAMME_DETAILS.find((x) => x.title === p.name);
              return (
                <li key={p.name} id={idOf(p.name)} className="scroll-mt-[100px]">
                  <Reveal className={`${COLS} rounded-[28px] bg-[#F3F6F3] p-[clamp(24px,4vw,56px)] max-[800px]:grid-cols-1 max-[600px]:rounded-[24px]`}>
                    <div>
                      <h2 className="t-h3">{p.name}</h2>
                      <p className="mt-3 t-lead">{p.line}</p>
                    </div>
                    {d && (
                      <div className="grid gap-7">
                        <div>
                          <h3 className="t-label">Who it’s for</h3>
                          <p className="mt-2 max-w-[600px] t-body">{d.who}</p>
                        </div>
                        <div>
                          <h3 className="t-label">What’s included</h3>
                          <p className="mt-2 max-w-[600px] t-body">{d.what}</p>
                        </div>
                      </div>
                    )}
                  </Reveal>
                </li>
              );
            })}
          </ul>
          <p className="mt-8 t-caption">Programmes are separate from the Horizon Assessment.</p>
        </Wrap>
      </Section>

      <Reserve />
    </>
  );
}
