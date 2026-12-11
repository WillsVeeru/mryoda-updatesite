"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode, type Ref, type RefObject } from "react";
import { AnimatePresence, motion, useInView } from "framer-motion";
import gsap from "gsap";
import { useAccount } from "@/context/account.context";
import { useRegion } from "@/context/region.context";
import { hiddenInRegion } from "@/lib/region-features";
import MaterialIcon from "@/components/yodaara/MaterialIcon";
import Reveal from "./Reveal";
import { Wrap } from "./Shared";
import { SubscribeChooser } from "./SubscribeChooser";
import type { FaqItem } from "@/lib/faq-data";
import { membershipDisplay } from "./MembershipTierCard";
import "./myhealth-portal.css";

/* ============================================================
   My Health. One implementation for both regions: each passes its own copy,
   voice and systems (US and India are written as separate experiences, not a
   translation). The page opens with the name prompt; everything after it is
   personalised with that name, and reads generically when it is skipped.
   Redesigned 2026-10-19 in the My Health portal's own language (user: "every section
   layout should change, basically redesign; the 3D model also no need; don't change
   content"; then "no need every section in card", "cleaner layout, simple smooth GSAP"):
   the portal's mist page, its horizon as a full-screen hero card, its cards with Tenor Sans
   inside them, Moss actions, its vivid statuses, its rows with icon tiles; the page's own
   type in the site's classes. Sections, each a scene in the open: hero, reports sorted (the
   scroll deals a deck of markers), the body systems, biological age, the plan (your day and
   the everyday features), roadmap and genetics, FAQ. The styles are myhealth-portal.css.
   ============================================================ */

/* state indexes the region's four sorted states: 0 worth/needs a look, 1 fine for now, 2 in range, 3 optimal */
export type SystemItem = { id: string; name: string; tracks: string; insight: string; state: 0 | 1 | 2 | 3 };
type Named = (name: string | null) => string;
export type MyHealthContent = {
  prompt: { headline: string; subline: string; field: string; button: string; skip: string };
  hero: { headline: Named; subline: string; cta: string; ctaHref: string };
  body: { label: string; headline: Named; body: string; sampleLabel: Named };
  systems: readonly SystemItem[];
  bioAge: { label: string; headline: Named; body: string; callouts: readonly [string, string, string] };
  sorted: { label: string; headline: string; body: string; states: readonly { state: string; meaning: string }[] };
  plan: { label: string; headline: string; body: string };
  roadmap: { label: string; headline: string; body: string };
  genetics: { label: string; headline: string; body: string };
  eatMove: { label: string; eat: string; move: string };
  everyday: readonly { label: string; headline: string; body: string; finePrint?: string }[];
  faqs: readonly FaqItem[];
  faqsOnPage: number;
};
type Join = () => void;

/* the portal's statuses, one per sorted state: the dot or bar, the words, the tint behind a chip */
const STATE_FILL = ["#E0473F", "#DE9222", "#38B048", "#23905A"];
const STATE_INK = ["#C0362F", "#8A5A00", "#0B7A3E", "#0B6B3A"];
const STATE_TINT = ["#FCE9E7", "#FBF1DC", "#E9F7EB", "#E1F2E4"];
/* where a state sits on a range track (the healthy band runs 32–72%) */
const STATE_POS = [0.88, 0.25, 0.5, 0.42];
const BAND = { from: 0.32, to: 0.72 };

/* a Google icon (Material Symbols Rounded) per system */
type IconName = Parameters<typeof MaterialIcon>[0]["name"];
const SYSTEM_ICON: Record<string, IconName> = {
  heart: "cardiology",
  liver: "gastroenterology",
  kidney: "nephrology",
  thyroid: "endocrinology",
  metabolic: "glucose",
  immune: "immunology",
  nutritional: "nutrition",
  hormonal: "endocrinology",
  blood: "bloodtype",
  bone: "orthopedics",
  digestive: "gastroenterology",
};
const iconFor = (id: string): IconName => SYSTEM_ICON[id] ?? "vital_signs";

function Icon({ name, className = "" }: { name: IconName; className?: string }) {
  return (
    <span aria-hidden className={`mhp-ico ${className}`}>
      <MaterialIcon name={name} className="h-[22px] w-[22px]" />
    </span>
  );
}

/* the portal's status chip: a tinted pill, its dot, the state's words */
function StateChip({ state, label, className = "" }: { state: number; label: string; className?: string }) {
  return (
    <span className={`mhp-chip ${className}`} style={{ background: STATE_TINT[state], color: STATE_INK[state] }}>
      <span aria-hidden className="h-2 w-2 rounded-full" style={{ background: STATE_FILL[state] }} />
      {label}
    </span>
  );
}

/* the section head in the site's own type (label, heading, intro); only the portal cards below it keep
   the portal's Tenor Sans (user, 2026-10-19: "except portal cards font, remaining fonts bring to site fonts").
   The label and the intro carry hooks for their scene's way in; the heading's words reveal on their own */
function Head({ label, title, body, className = "" }: { label: string; title: string; body?: string; className?: string }) {
  return (
    <div className={className}>
      <p data-head-eyebrow className="t-eyebrow">
        {label}
      </p>
      <Reveal as="h2" variant="words" className="mt-[18px] t-h2 [text-wrap:balance]">
        {title}
      </Reveal>
      {body && (
        <p data-head-lead className="mt-5 max-w-[640px] t-lead [text-wrap:pretty]">
          {body}
        </p>
      )}
    </div>
  );
}

/* a section in the open (user, 2026-10-19: "no need every section in card", then "cleaner layout, simple smooth
   GSAP animations"): the site's page width and section spacing, a full screen tall where its content fills one,
   on the mist page or a full-width white band. Only the hero is a card */
function Scene({ id, tone = "mist", full = true, sceneRef, children }: { id?: string; tone?: "mist" | "white"; full?: boolean; sceneRef?: Ref<HTMLElement>; children: ReactNode }) {
  return (
    <section ref={sceneRef} id={id} className={`flex scroll-mt-[88px] items-center py-[var(--section-y)] ${full ? "min-h-[100svh]" : ""} ${tone === "white" ? "mhp-band-white bg-white" : ""}`}>
      <Wrap className="w-full">{children}</Wrap>
    </section>
  );
}

/* a scene's GSAP: ScrollTrigger loads on demand, everything is scoped to the section and reverted when it goes;
   nothing runs for reduced motion, where the section simply shows */
type ScrollTriggerType = typeof import("gsap/ScrollTrigger").ScrollTrigger;
function useScene(ref: RefObject<HTMLElement | null>, build: (el: HTMLElement, ScrollTrigger: ScrollTriggerType) => void) {
  const reduce = useReduce();
  useEffect(() => {
    const el = ref.current;
    if (!el || reduce) return;
    let ctx: gsap.Context | undefined;
    let cancelled = false;
    (async () => {
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      ctx = gsap.context(() => build(el, ScrollTrigger), el);
    })();
    return () => {
      cancelled = true;
      ctx?.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduce]);
}

/* the shared way in, once, as the section's top reaches 72% of the screen: the label slides in, the intro rises */
const sceneIntro = (el: HTMLElement) => {
  const tl = gsap.timeline({ defaults: { ease: "power3.out" }, scrollTrigger: { trigger: el, start: "top 72%", once: true } });
  if (el.querySelector("[data-head-eyebrow]")) tl.from("[data-head-eyebrow]", { x: -18, opacity: 0, duration: 0.6 }, 0);
  if (el.querySelector("[data-head-lead]")) tl.from("[data-head-lead]", { y: 18, opacity: 0, duration: 0.7 }, 0.3);
  return tl;
};

/* ---------- the opening moment ---------- */
/* The page loads, then mists over behind the portal's dialog and asks the visitor's name (if
   they have no access yet). The answer, or the skip, is remembered for the browsing session; a
   signed-in member's name is used instead and the question never appears. */
const NAME_KEY = "mryoda_myhealth_name";
const SKIP_KEY = "mryoda_myhealth_skipped";
type Stage = "pending" | "ask" | "ready";
function useVisitorName() {
  const { user, hydrated } = useAccount();
  const [name, setName] = useState<string | null>(null);
  const [stage, setStage] = useState<Stage>("pending");
  useEffect(() => {
    if (!hydrated) return;
    if (user?.name) {
      setName(user.name.split(" ")[0]);
      setStage("ready");
      return;
    }
    let saved: string | null = null;
    let skipped = false;
    try {
      saved = window.sessionStorage.getItem(NAME_KEY);
      skipped = window.sessionStorage.getItem(SKIP_KEY) === "1";
    } catch {
      /* storage blocked: ask, and simply do not remember */
    }
    if (saved) setName(saved);
    setStage(saved || skipped ? "ready" : "ask");
  }, [user, hydrated]);
  const save = (n: string) => {
    const clean = n.trim();
    try {
      if (clean) window.sessionStorage.setItem(NAME_KEY, clean);
      else window.sessionStorage.setItem(SKIP_KEY, "1");
    } catch {
      /* ignore */
    }
    if (clean) setName(clean);
    setStage("ready");
  };
  return { name, stage, save };
}

function NamePrompt({ onSave, copy }: { onSave: (n: string) => void; copy: MyHealthContent["prompt"] }) {
  const [value, setValue] = useState("");
  const boxRef = useRef<HTMLDivElement>(null);
  /* while it is open: Escape skips and Tab cycles inside the card (the cover handles scrolling) */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onSave("");
        return;
      }
      if (e.key !== "Tab") return;
      const focusable = boxRef.current?.querySelectorAll<HTMLElement>("input, button");
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onSave]);
  return (
    <div className="relative z-10 grid min-h-svh place-items-center p-5" role="dialog" aria-modal="true" aria-label={copy.headline}>
      <motion.div
        ref={boxRef}
        initial={{ opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1], delay: 0.3 }}
        className="mhp-dialog relative w-full max-w-[440px]"
      >
        <img src="/myhealth/myhealth-logo.svg" alt="My Health" className="h-6 w-auto" />
        <h2 className="mt-6 mhp-h3">{copy.headline}</h2>
        <p className="mt-2 mhp-body">{copy.subline}</p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSave(value);
          }}
        >
          <input
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder={copy.field}
            aria-label={copy.field}
            autoFocus
            maxLength={40}
            className="mhp-input mt-6"
          />
          <button type="submit" className="mhp-btn is-primary mt-4 w-full">
            {copy.button}
          </button>
          <button type="button" onClick={() => onSave("")} className="mx-auto mt-3 block px-2 py-2 text-[13px] text-[#65655F] transition-colors hover:text-ink">
            {copy.skip}
          </button>
        </form>
      </motion.div>
    </div>
  );
}

function OpeningMoment({ copy, onSave }: { copy: MyHealthContent["prompt"]; onSave: (n: string) => void }) {
  return (
    <motion.div
      key="opening"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: { duration: 0.5, ease: "easeOut" } }}
      exit={{ opacity: 0, transition: { duration: 0.4, ease: "easeInOut" } }}
      className="fixed inset-0 z-[90] overflow-hidden bg-[#E8E7E5]/55 backdrop-blur-xl"
      data-lenis-prevent
    >
      <button type="button" aria-label="Skip for now" onClick={() => onSave("")} className="absolute inset-0 cursor-default" />
      <NamePrompt onSave={onSave} copy={copy} />
    </motion.div>
  );
}

/* reduced motion that agrees with the server render while hydrating (framer's hook reads the setting on the
   first client render, which made the counters and the hero's words mismatch for those visitors) */
const REDUCE_MQ = "(prefers-reduced-motion: reduce)";
const subscribeReduce = (cb: () => void) => {
  const mq = window.matchMedia(REDUCE_MQ);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const useReduce = () => useSyncExternalStore(subscribeReduce, () => window.matchMedia(REDUCE_MQ).matches, () => false);

/* ---------- counting number ---------- */
function useCountUp(target: number, from: number, run: boolean, duration = 1600) {
  const reduce = useReduce();
  const [v, setV] = useState(from);
  useEffect(() => {
    if (!run || reduce) return;
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / duration);
      setV(Math.round(from + (target - from) * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, from, run, duration, reduce]);
  return reduce ? target : v;
}

/* wide screens get the list beside its detail; the server renders the wide layout */
const WIDE = "(min-width: 1024px)";
const subscribeWide = (cb: () => void) => {
  const mq = window.matchMedia(WIDE);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const useWide = () => useSyncExternalStore(subscribeWide, () => window.matchMedia(WIDE).matches, () => true);

const RISE = { duration: 0.8, ease: [0.2, 0.8, 0.2, 1] as const };
const rise = (reduce: boolean, delay: number) => (reduce ? { duration: 0 } : { ...RISE, delay });

/* ---------- the hero: the portal's horizon card ---------- */
/* the greeting on the left, and the systems at a glance on a glass panel over the hills. The card fills the
   first screen on every device: the viewport less the header's 76px and a 12px gap above and below it */
function Glance({ content }: { content: MyHealthContent }) {
  const { systems } = content;
  const states = content.sorted.states;
  const order = [3, 2, 1, 0].filter((s) => systems.some((x) => x.state === s));
  const watch = [...systems].sort((a, b) => a.state - b.state).slice(0, 3);
  return (
    <div className="mhp-glass">
      <div className="flex gap-1.5" aria-hidden>
        {order.map((s) => (
          <span key={s} className="flex gap-1" style={{ flex: systems.filter((x) => x.state === s).length }}>
            {systems
              .filter((x) => x.state === s)
              .map((x) => (
                <span key={x.id} className="h-[22px] flex-1 rounded-[5px]" style={{ background: STATE_FILL[s] }} />
              ))}
          </span>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
        {order.map((s) => (
          <p key={s} className="leading-tight">
            <span className="mhp-num block text-[22px] text-ink">{systems.filter((x) => x.state === s).length}</span>
            <span className="text-[12px] text-[#65655F]">{states[s].state}</span>
          </p>
        ))}
      </div>
      <ul className="mt-5 border-t border-[rgba(28,31,26,.08)]">
        {watch.map((x) => (
          <li key={x.id} className="flex items-center gap-3 border-b border-[rgba(28,31,26,.08)] py-3 last:border-b-0 last:pb-0">
            <Icon name={iconFor(x.id)} className="!h-9 !w-9 !rounded-[10px]" />
            <span className="min-w-0 flex-1 text-[15px] font-medium text-ink">{x.name}</span>
            <span className="inline-flex items-center gap-1.5 text-[12.5px] font-medium" style={{ color: STATE_INK[x.state] }}>
              <span aria-hidden className="h-2 w-2 rounded-full" style={{ background: STATE_FILL[x.state] }} />
              {states[x.state].state}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* the sky turns through the portal's four parts of the day, each a Nano Banana Pro horizon in the palette;
   at night the words turn light. It only turns while the hero is on screen, and holds on daylight for
   reduced motion */
const DAYPARTS = [
  { key: "day", src: "/myhealth/portal-horizon.jpg", dark: false },
  { key: "evening", src: "/myhealth/portal-horizon-evening.jpg", dark: false },
  { key: "night", src: "/myhealth/portal-horizon-night.jpg", dark: true },
  { key: "morning", src: "/myhealth/portal-horizon-morning.jpg", dark: false },
] as const;
const DAYPART_HOLD = 6500;

function Hero({ name, content, onJoin }: { name: string | null; content: MyHealthContent; onJoin: Join }) {
  const reduce = useReduce();
  const greeting = content.hero.headline(name);
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { amount: 0.25 });
  const [part, setPart] = useState(0);
  useEffect(() => {
    if (!inView || reduce) return;
    const t = window.setInterval(() => {
      if (document.visibilityState === "visible") setPart((p) => (p + 1) % DAYPARTS.length);
    }, DAYPART_HOLD);
    return () => window.clearInterval(t);
  }, [inView, reduce]);
  const dark = !reduce && DAYPARTS[part].dark;
  return (
    <section ref={ref} id="dashboard" className="mhp-hero" data-dark={dark ? "" : undefined} data-daypart={DAYPARTS[reduce ? 0 : part].key}>
      <div aria-hidden className="mhp-sky-wrap">
        {DAYPARTS.map((d, i) => (
          <span key={d.key} className={`mhp-sky ${i === (reduce ? 0 : part) ? "is-on" : ""}`} style={{ backgroundImage: `url(${d.src})` }} />
        ))}
        <span className="mhp-veil" />
        <span className="mhp-veil is-night" />
      </div>
      <div className="relative z-[2] grid min-h-[calc(100svh-100px)] grid-cols-1 content-center items-center gap-10 px-[clamp(24px,4.4vw,64px)] pb-[clamp(104px,17svh,180px)] pt-[clamp(32px,6svh,64px)] min-[1024px]:grid-cols-[minmax(0,1fr)_minmax(320px,380px)] max-[600px]:px-5 max-[600px]:pb-[clamp(64px,12svh,140px)] max-[600px]:pt-[clamp(24px,4svh,48px)]">
        <div className="mhp-hero-copy min-w-0 max-w-[600px]">
          <motion.img
            src="/myhealth/myhealth-logo.svg"
            alt="My Health"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={rise(reduce, 0.1)}
            className="mhp-hero-logo h-[26px] w-auto max-[600px]:h-[22px]"
          />
          <h1 className="mt-7 t-h1 text-[clamp(38px,4.3vw,62px)] [text-wrap:balance] max-[600px]:mt-5">
            {greeting.split(" ").map((word, i) => (
              <motion.span key={`${word}-${i}`} initial={{ opacity: 0, y: "0.4em" }} animate={{ opacity: 1, y: 0 }} transition={rise(reduce, 0.15 + i * 0.05)} className="inline-block">
                {word}&nbsp;
              </motion.span>
            ))}
          </h1>
          <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={rise(reduce, 0.5)} className="mt-5 max-w-[500px] t-lead [text-wrap:pretty]">
            {content.hero.subline}
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={rise(reduce, 0.65)} className="mt-8 flex flex-wrap items-center gap-3 max-[600px]:mt-6">
            <button type="button" data-subscribe onClick={onJoin} className="mhp-btn is-primary">
              {content.hero.cta}
              <MaterialIcon name="arrow_forward" className="h-[18px] w-[18px]" />
            </button>
            <a href="#body" className="mhp-btn is-ghost">
              Explore your body systems
              <MaterialIcon name="expand_more" className="h-5 w-5" />
            </a>
          </motion.div>
        </div>
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={rise(reduce, 0.45)} className="max-[600px]:hidden min-[601px]:max-[1023px]:max-w-[420px]">
          <Glance content={content} />
        </motion.div>
      </div>
    </section>
  );
}

/* ---------- the systems: the portal's "Your systems" rows beside the open system ---------- */
/* a range track: the healthy band, and the state's dot where it sits (with the stretch outside
   the band drawn in the state's colour) */
function Track({ state, className = "" }: { state: number; className?: string }) {
  const pos = STATE_POS[state];
  const out = pos > BAND.to ? { left: BAND.to, width: pos - BAND.to } : pos < BAND.from ? { left: pos, width: BAND.from - pos } : null;
  return (
    <span aria-hidden className={`mhp-track ${className}`}>
      <span className="mhp-track-band" style={{ left: `${BAND.from * 100}%`, width: `${(BAND.to - BAND.from) * 100}%` }} />
      {out && <span className="mhp-track-out" style={{ left: `${out.left * 100}%`, width: `${out.width * 100}%`, background: STATE_FILL[state], transformOrigin: pos > BAND.to ? "0% 50%" : "100% 50%" }} />}
      <span className="mhp-track-dot" style={{ left: `${pos * 100}%`, background: STATE_FILL[state] }} />
    </span>
  );
}

const TOUR_EVERY = 4800;

/* Your body systems, on a white band: the head and the open system on the left (held in view on wide screens),
   the list on the right. On the way in the rows rise one by one and each dot slides onto its range; the open
   system steps through the list while it is in view, until a visitor picks one */
function Systems({ name, content }: { name: string | null; content: MyHealthContent }) {
  const { systems } = content;
  const states = content.sorted.states;
  const count = systems.length;
  const wide = useWide();
  const reduce = useReduce();
  const sceneRef = useRef<HTMLElement>(null);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.35 });
  const [active, setActive] = useState(0);
  const [picked, setPicked] = useState(false); // a visitor's own pick ends the tour
  const [hover, setHover] = useState(false);
  useEffect(() => {
    if (!wide || !inView || picked || hover || reduce) return;
    const t = window.setInterval(() => setActive((i) => (i + 1) % count), TOUR_EVERY);
    return () => window.clearInterval(t);
  }, [wide, inView, picked, hover, reduce, count]);
  const pick = (i: number) => {
    setPicked(true);
    setActive(i);
  };
  const step = (dir: 1 | -1) => pick((active + dir + count) % count);
  const current = systems[active];

  useScene(sceneRef, (el) => {
    const tl = sceneIntro(el);
    tl.from("[data-sys-row]", { y: 18, opacity: 0, duration: 0.55, stagger: 0.05 }, 0.3);
    if (el.querySelector("[data-sys-row] .mhp-track-dot")) tl.from("[data-sys-row] .mhp-track-dot", { left: "52%", duration: 0.9, stagger: 0.05 }, 0.55);
    if (el.querySelector("[data-sys-row] .mhp-track-out")) tl.from("[data-sys-row] .mhp-track-out", { scaleX: 0, duration: 0.8, stagger: 0.05 }, 0.65);
    if (el.querySelector("[data-sys-detail]")) tl.from("[data-sys-detail]", { y: 32, opacity: 0, duration: 0.8 }, 0.45);
  });

  return (
    <Scene id="body" tone="white" sceneRef={sceneRef}>
      <div ref={ref} className="grid items-start gap-x-[clamp(40px,6vw,104px)] gap-y-10 min-[1024px]:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        <div className="min-[1024px]:sticky min-[1024px]:top-28">
          <Head label={content.body.label} title={content.body.headline(name)} body={content.body.body} />
          {wide && current && (
            <div data-sys-detail id="mhp-sys-detail" role="tabpanel" aria-labelledby={`mhp-sys-${current.id}`} className="mhp-tile mt-[clamp(28px,3vw,40px)] !p-[clamp(22px,2.4vw,32px)]">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={current.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: reduce ? 0 : 0.32, ease: [0.2, 0.8, 0.2, 1] }}>
                  <div className="flex items-center gap-4">
                    <Icon name={iconFor(current.id)} className="!h-12 !w-12 !rounded-[14px]" />
                    <h3 className="mhp-h3 !text-[clamp(24px,2.2vw,30px)]">{current.name}</h3>
                    <StateChip state={current.state} label={states[current.state].state} className="ml-auto" />
                  </div>
                  <p className="mt-6 mhp-eyebrow">What it tracks</p>
                  <p className="mt-2 mhp-lead !text-[15px]">{current.tracks}</p>
                  <p className="mt-5 mhp-eyebrow">Example insight</p>
                  <p className="mt-2 text-[16px] leading-[1.55] text-ink">{current.insight}</p>
                </motion.div>
              </AnimatePresence>
              <div className="mt-6 flex items-center justify-end gap-2">
                {([-1, 1] as const).map((dir) => (
                  <button key={dir} type="button" onClick={() => step(dir)} aria-label={dir === 1 ? "Next system" : "Previous system"} className="mhp-round">
                    <MaterialIcon name={dir === 1 ? "arrow_forward" : "arrow_back"} className="h-[18px] w-[18px]" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div>
          <div role="tablist" aria-label={content.body.label} aria-orientation="vertical" onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)} className="flex flex-col">
            {systems.map((x, i) => {
              const on = i === active;
              return (
                <div key={x.id} data-sys-row className="mhp-sys-wrap">
                  <button
                    type="button"
                    role="tab"
                    id={`mhp-sys-${x.id}`}
                    aria-selected={on}
                    aria-controls={wide ? "mhp-sys-detail" : `mhp-sys-panel-${x.id}`}
                    aria-expanded={wide ? undefined : on}
                    onClick={() => pick(wide ? i : on ? -1 : i)}
                    onKeyDown={(e) => {
                      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
                      e.preventDefault();
                      const next = (i + (e.key === "ArrowDown" ? 1 : -1) + count) % count;
                      pick(next);
                      document.getElementById(`mhp-sys-${systems[next].id}`)?.focus();
                    }}
                    className={`mhp-sys ${on ? "is-on" : ""}`}
                  >
                    <Icon name={iconFor(x.id)} />
                    <span className="min-w-0">
                      <span className="block text-[15px] font-medium text-ink">{x.name}</span>
                      <span className="mt-0.5 block truncate text-[13px] text-[#65655F] max-[1023px]:hidden">{x.tracks}</span>
                      <span className="mt-0.5 inline-flex items-center gap-1.5 text-[12.5px] font-medium min-[1024px]:hidden" style={{ color: STATE_INK[x.state] }}>
                        <span aria-hidden className="h-2 w-2 rounded-full" style={{ background: STATE_FILL[x.state] }} />
                        {states[x.state].state}
                      </span>
                    </span>
                    <span className="max-[1023px]:hidden">
                      <Track state={x.state} />
                      <span className="mt-1.5 block text-right text-[12px] font-medium" style={{ color: STATE_INK[x.state] }}>
                        {states[x.state].state}
                      </span>
                    </span>
                    <MaterialIcon name={wide ? "chevron_right" : "expand_more"} className={`h-5 w-5 text-[#65655F] transition-transform duration-300 ${!wide && on ? "rotate-180" : ""}`} />
                  </button>
                  {/* under 1024px the open system unfolds in its row */}
                  {!wide && (
                    <div id={`mhp-sys-panel-${x.id}`} role="tabpanel" aria-labelledby={`mhp-sys-${x.id}`} hidden={!on} className="pb-5 pl-[56px] pr-2">
                      <p className="mhp-eyebrow !text-[11px]">What it tracks</p>
                      <p className="mt-1.5 mhp-body">{x.tracks}</p>
                      <p className="mt-4 mhp-eyebrow !text-[11px]">Example insight</p>
                      <p className="mt-1.5 text-[15px] leading-[1.55] text-ink">{x.insight}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <p className="mt-6 t-caption">{content.body.sampleLabel(name)}</p>
        </div>
      </div>
    </Scene>
  );
}

/* ---------- biological age: the portal's tree rings ---------- */
const CALLOUT_ICONS: readonly IconName[] = ["bloodtype", "genetics", "vital_signs"];
/* the bell curve under the number: the calendar age on the crest, the biological age to its left */
const CURVE = "M8 70 C 60 70, 78 66, 104 46 C 124 30, 136 14, 160 14 C 184 14, 196 30, 216 46 C 242 66, 260 70, 312 70";

/* On the mist: the words and the three sources on the left, the tree rings on the right. On the way in the
   picture opens out from a smaller frame as it settles, the reading rises onto it, the curve draws and the number
   counts down to 34; the rings then drift a little against the scroll */
function BiologicalAge({ name, content }: { name: string | null; content: MyHealthContent }) {
  const sceneRef = useRef<HTMLElement>(null);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-15% 0px" });
  const age = useCountUp(34, 41, inView, 1800);
  /* the dot slides from the crest (41) down the left flank as the number counts to 34 */
  const t = (41 - age) / 7;
  const dotX = 160 - t * 62;
  const dotY = 14 + t * 30;

  useScene(sceneRef, (el) => {
    const tl = sceneIntro(el);
    tl.from("[data-callout]", { y: 14, opacity: 0, duration: 0.5, stagger: 0.08 }, 0.5)
      .fromTo("[data-rings]", { clipPath: "inset(12% 12% 12% 12% round 32px)" }, { clipPath: "inset(0% 0% 0% 0% round 24px)", duration: 1.3, ease: "power3.inOut" }, 0.1)
      .from("[data-rings-img]", { scale: 1.2, duration: 1.7 }, 0.1)
      .from("[data-rings-glass]", { y: 36, opacity: 0, duration: 0.9 }, 0.75);
    const curve = el.querySelector<SVGPathElement>("[data-curve]");
    if (curve) {
      const len = curve.getTotalLength();
      tl.fromTo(curve, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 1.2, ease: "power2.inOut" }, 0.95);
    }
    gsap.fromTo("[data-rings-img]", { yPercent: -5 }, { yPercent: 5, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
  });

  return (
    <Scene id="biological-age" sceneRef={sceneRef}>
      <div className="grid items-center gap-[clamp(40px,6vw,104px)] min-[1024px]:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div>
          <Head label={content.bioAge.label} title={content.bioAge.headline(name)} body={content.bioAge.body} />
          <ul className="mt-9 flex flex-wrap gap-x-8 gap-y-4">
            {content.bioAge.callouts.map((label, i) => (
              <li key={label} data-callout className="flex items-center gap-3">
                <Icon name={CALLOUT_ICONS[i]} className="!h-10 !w-10 !rounded-[12px]" />
                <span className="text-[15px] font-medium text-ink">{label}</span>
              </li>
            ))}
          </ul>
        </div>
        <div ref={ref} data-rings className="mhp-rings relative mx-auto aspect-square w-full max-w-[580px]">
          <div data-rings-img aria-hidden className="mhp-rings-img" />
          <div data-rings-glass className="mhp-rings-glass absolute inset-x-[12%] bottom-[9%] text-center text-white max-[600px]:inset-x-[6%]">
            <p className="mhp-num text-[clamp(48px,5.4vw,68px)] leading-none">{age}</p>
            <p className="mt-2 text-[11px] font-semibold uppercase tracking-[.16em] text-white/80">biological age</p>
            <svg viewBox="0 0 320 84" className="mt-4 w-full" aria-hidden>
              <path data-curve d={CURVE} fill="none" stroke="rgba(255,255,255,.75)" strokeWidth="1.6" />
              <line x1="0" x2="320" y1="70" y2="70" stroke="rgba(255,255,255,.3)" strokeDasharray="2 4" />
              <line x1="160" x2="160" y1="14" y2="70" stroke="rgba(255,255,255,.35)" strokeDasharray="2 3" />
              <circle cx="160" cy="70" r="3" fill="#fff" />
              <circle cx={dotX} cy={dotY} r="9" fill="rgba(255,255,255,.25)" />
              <circle cx={dotX} cy={dotY} r="4.5" fill="#fff" />
            </svg>
            <p className="mt-3 text-[12.5px] text-white/85">Calendar age 41</p>
          </div>
        </div>
      </div>
    </Scene>
  );
}

/* ---------- reports, sorted: the portal's "At a glance" strip, and one marker in turn ---------- */
/* illustrative markers, one per state (the state names come from the region's copy) */
type SampleMarker = {
  name: string;
  value: number;
  decimals: number;
  unit: string;
  range: string;
  pos: number; // where the reading sits on the range track, 0..1
  state: 0 | 1 | 2 | 3;
  delta: string;
  down: boolean;
  spark: number[]; // last six results, 0..1
};
const SAMPLE_MARKERS: readonly SampleMarker[] = [
  { name: "Triglycerides / HDL ratio", value: 2.67, decimals: 2, unit: "Ratio", range: "0–2 Ratio", pos: 0.9, state: 0, delta: "-0.11", down: true, spark: [0.72, 0.6, 0.38, 0.3, 0.52, 0.66] },
  { name: "Vitamin D", value: 27, decimals: 0, unit: "ng/mL", range: "30–100 ng/mL", pos: 0.28, state: 1, delta: "+4", down: false, spark: [0.2, 0.26, 0.24, 0.34, 0.4, 0.46] },
  { name: "HbA1c", value: 5.3, decimals: 1, unit: "%", range: "4–5.6 %", pos: 0.56, state: 2, delta: "-0.2", down: true, spark: [0.62, 0.58, 0.6, 0.5, 0.46, 0.42] },
  { name: "LDL cholesterol", value: 78, decimals: 0, unit: "mg/dL", range: "0–100 mg/dL", pos: 0.42, state: 3, delta: "-12", down: true, spark: [0.7, 0.66, 0.58, 0.52, 0.44, 0.36] },
];
const SPARK_W = 140;
const SPARK_H = 56;
const sparkPath = (pts: number[], area: boolean) => {
  const step = SPARK_W / (pts.length - 1);
  const line = pts.map((v, i) => `${i ? "L" : "M"}${(i * step).toFixed(1)} ${(SPARK_H - 4 - v * (SPARK_H - 8)).toFixed(1)}`).join(" ");
  return area ? `${line} L${SPARK_W} ${SPARK_H} L0 ${SPARK_H} Z` : line;
};
/* the deck: the front card white, the two behind it in deeper mists so their edges read without a stroke or a
   shadow (house rule), the fourth waiting out of sight behind them */
const DECK_FILL = ["#FFFFFF", "#E6E5E0", "#DBDAD4", "#DBDAD4"];
const deckAt = (depth: number) => {
  const d = Math.min(depth, 3);
  return { y: d * 24, scale: 1 - d * 0.035, opacity: depth > 2 ? 0 : 1, backgroundColor: DECK_FILL[d], zIndex: 10 - depth };
};
const DEAL_EVERY = 3.2; // seconds between deals when the section is not pinned

/* one marker as a portal card: its name and state, the reading, the trend, the reading on its range. The data-
   attributes carry what GSAP needs when the card comes to the front */
function MarkerCard({ m, states, depth }: { m: SampleMarker; states: MyHealthContent["sorted"]["states"]; depth: number }) {
  const lastY = SPARK_H - 4 - m.spark[m.spark.length - 1] * (SPARK_H - 8);
  const out = m.pos > BAND.to ? { left: BAND.to, width: m.pos - BAND.to, origin: "0% 50%" } : m.pos < BAND.from ? { left: m.pos, width: BAND.from - m.pos, origin: "100% 50%" } : null;
  const rest = deckAt(depth);
  return (
    <div
      data-deck-card
      className="[grid-area:1/1] origin-top rounded-[24px] p-[clamp(20px,3vw,44px)] will-change-transform"
      style={{ transform: `translateY(${rest.y}px) scale(${rest.scale})`, opacity: rest.opacity, backgroundColor: rest.backgroundColor, zIndex: rest.zIndex }}
    >
      <div className="flex items-start justify-between gap-4">
        <p className="text-[clamp(16px,1.3vw,19px)] font-medium leading-[1.35] text-ink">{m.name}</p>
        <StateChip state={m.state} label={states[m.state].state} className="shrink-0" />
      </div>
      <div className="mt-[clamp(20px,2.4vw,36px)] flex flex-wrap items-end gap-x-10 gap-y-5">
        <p className="flex items-baseline gap-2">
          <span data-deck-value={m.value} data-decimals={m.decimals} className="mhp-num text-[clamp(48px,5vw,72px)] leading-none text-ink">
            {m.value.toFixed(m.decimals)}
          </span>
          <span className="text-[14px] text-[#65655F]">{m.unit}</span>
        </p>
        <div className="ml-auto flex items-center gap-4 max-[600px]:ml-0">
          <svg viewBox={`0 0 ${SPARK_W} ${SPARK_H}`} width={SPARK_W} height={SPARK_H} aria-hidden className="shrink-0 overflow-visible max-[600px]:w-[110px]">
            <path d={sparkPath(m.spark, true)} fill={STATE_FILL[m.state]} fillOpacity=".12" />
            <path data-deck-spark d={sparkPath(m.spark, false)} fill="none" stroke={STATE_FILL[m.state]} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx={SPARK_W} cy={lastY} r="4" fill={STATE_FILL[m.state]} />
          </svg>
          <span className="mhp-chip !px-3 tabular-nums" style={{ background: STATE_TINT[m.state], color: STATE_INK[m.state] }}>
            <MaterialIcon name="arrow_forward" className={`h-3.5 w-3.5 ${m.down ? "rotate-90" : "-rotate-90"}`} />
            {m.delta}
          </span>
        </div>
      </div>
      {/* the reading on its range: the healthy band, the stretch outside it, the dot */}
      <div className="relative mt-[clamp(28px,3vw,44px)] h-6" aria-hidden>
        <span className="mhp-track absolute inset-x-0 top-1/2 -translate-y-1/2 !h-5">
          <span className="mhp-track-band !h-[7px]" style={{ left: `${BAND.from * 100}%`, width: `${(BAND.to - BAND.from) * 100}%` }} />
        </span>
        {out && <span data-deck-out data-origin={out.origin} className="absolute top-1/2 h-[2px] -translate-y-1/2" style={{ left: `${out.left * 100}%`, width: `${out.width * 100}%`, background: STATE_FILL[m.state] }} />}
        <span data-deck-dot data-pos={`${m.pos * 100}%`} className="mhp-track-dot !h-3.5 !w-3.5" style={{ left: `${m.pos * 100}%`, background: STATE_FILL[m.state] }} />
      </div>
      <p className="mt-4 text-[14px] text-[#65655F]">
        Healthy range <span className="font-medium text-ink">{m.range}</span>
      </p>
    </div>
  );
}

/* the section holds the screen on wide, tall-enough screens and the scroll deals the deck; elsewhere it fills one
   screen and deals itself while in view */
const PIN_MQ = "(min-width: 1024px) and (min-height: 720px)";
const subscribePin = (cb: () => void) => {
  const mq = window.matchMedia(PIN_MQ);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const usePinRoom = () => useSyncExternalStore(subscribePin, () => window.matchMedia(PIN_MQ).matches, () => false);

/* Reports, sorted, straight under the hero (user, 2026-10-19: "bring it below the hero, more animated, viewport height,
   reveals and some GSAP"). On the way in the label slides, the intro rises, each state's blocks grow and its count
   ticks up, and the four marker cards rise into a deck. Then, pinned, the scroll deals them: the front card lifts
   away, the next comes forward (its dot slides onto the range, its trend draws, its number counts) and the state
   it belongs to lights up in the list, Needs a look → Fine for now → In range → Optimal. Unpinned, the same deal
   runs on a clock while the section is in view, the front card going round to the back. Reduced motion: a still deck. */
function SortedMarkers({ content }: { content: MyHealthContent }) {
  const { systems } = content;
  const states = content.sorted.states;
  const reduce = useReduce();
  const room = usePinRoom();
  const pinned = room && !reduce;
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || reduce) return;
    let ctx: gsap.Context | undefined;
    let timer: gsap.core.Tween | undefined;
    let cancelled = false;
    (async () => {
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      ctx = gsap.context(() => {
        const cards = gsap.utils.toArray<HTMLElement>("[data-deck-card]", el);
        const items = gsap.utils.toArray<HTMLElement>("[data-state-item]", el);
        const n = cards.length;
        cards.forEach((c, k) => gsap.set(c, deckAt(k)));
        gsap.set(items, { opacity: (i: number) => (i === 0 ? 1 : 0.4) });

        /* a card coming to the front */
        const arrive = (card: HTMLElement, tl: gsap.core.Timeline, at: number, dur: number) => {
          const dot = card.querySelector<HTMLElement>("[data-deck-dot]");
          const out = card.querySelector<HTMLElement>("[data-deck-out]");
          const spark = card.querySelector<SVGPathElement>("[data-deck-spark]");
          const val = card.querySelector<HTMLElement>("[data-deck-value]");
          if (dot) tl.fromTo(dot, { left: "52%" }, { left: dot.dataset.pos, duration: dur, ease: "power3.out" }, at);
          if (out) tl.fromTo(out, { scaleX: 0, transformOrigin: out.dataset.origin }, { scaleX: 1, duration: dur, ease: "power3.out" }, at);
          if (spark) {
            const len = spark.getTotalLength();
            tl.fromTo(spark, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: dur, ease: "power2.out" }, at);
          }
          if (val) {
            const target = Number(val.dataset.deckValue);
            const decimals = Number(val.dataset.decimals);
            const p = { v: target * 0.6 };
            tl.fromTo(p, { v: target * 0.6 }, { v: target, duration: dur, ease: "power2.out", onUpdate: () => void (val.textContent = p.v.toFixed(decimals)) }, at);
          }
        };

        /* the way in. It moves only wrappers and parts (the deck, the rows' insides, the blocks), never what the
           deal moves (the cards, the rows' highlight), so a fast scroll cannot leave the two fighting */
        const intro = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 72%", once: true } });
        intro
          .from("[data-sorted-eyebrow]", { x: -18, opacity: 0, duration: 0.6, ease: "power3.out" }, 0)
          .from("[data-sorted-lead]", { y: 18, opacity: 0, duration: 0.7, ease: "power3.out" }, 0.35)
          .from("[data-state-item] > *", { y: 22, opacity: 0, duration: 0.6, stagger: 0.05, ease: "power3.out" }, 0.45)
          .from("[data-state-bar] > span", { scaleX: 0, transformOrigin: "0% 50%", duration: 0.7, stagger: 0.035, ease: "power3.out" }, 0.55)
          .from("[data-deck]", { y: 90, opacity: 0, rotate: 2, duration: 1, ease: "power3.out" }, 0.2);
        gsap.utils.toArray<HTMLElement>("[data-count]", el).forEach((c) => {
          const target = Number(c.dataset.count);
          const p = { v: 0 };
          intro.fromTo(p, { v: 0 }, { v: target, duration: 1, ease: "power2.out", onUpdate: () => void (c.textContent = String(Math.round(p.v))) }, 0.6);
        });
        arrive(cards[0], intro, 0.7, 1.1);

        if (pinned) {
          /* the scroll deals the deck: a breath on each card, the lift, the next forward */
          const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.8 } });
          tl.to({}, { duration: 0.35 });
          for (let i = 0; i < n - 1; i++) {
            const at = 0.35 + i * 1.2;
            /* the card lifts away solid and only fades at the end of its lift, so its words never ghost over the next */
            tl.to(cards[i], { yPercent: -120, rotate: -6, duration: 0.8, ease: "power2.in" }, at).to(cards[i], { opacity: 0, duration: 0.22, ease: "none" }, at + 0.58);
            for (let k = i + 1; k < n; k++) tl.to(cards[k], { ...deckAt(k - i - 1), duration: 0.8, ease: "power2.inOut" }, at);
            tl.to(items[i], { opacity: 0.4, duration: 0.4 }, at + 0.3).to(items[i + 1], { opacity: 1, duration: 0.4 }, at + 0.3);
            arrive(cards[i + 1], tl, at + 0.35, 0.7);
          }
          tl.to({}, { duration: 0.5 });
        } else {
          /* on a clock while in view; the front card goes round to the back */
          let order = cards.map((_, k) => k);
          const deal = () => {
            const [top, ...rest] = order;
            const next = rest[0];
            const tl = gsap.timeline();
            tl.to(cards[top], { yPercent: -110, rotate: -5, duration: 0.6, ease: "power2.in" }, 0).to(cards[top], { opacity: 0, duration: 0.18, ease: "none" }, 0.42);
            rest.forEach((c, d) => tl.to(cards[c], { ...deckAt(d), duration: 0.7, ease: "power3.inOut" }, 0.1));
            tl.set(cards[top], { yPercent: 0, rotate: 0, ...deckAt(n - 1) }, 0.7);
            tl.to(items[top], { opacity: 0.4, duration: 0.4 }, 0.2).to(items[next], { opacity: 1, duration: 0.4 }, 0.2);
            arrive(cards[next], tl, 0.3, 0.8);
            order = [...rest, top];
          };
          const loop = () => {
            timer = gsap.delayedCall(DEAL_EVERY, () => {
              ctx?.add(deal);
              loop();
            });
          };
          ScrollTrigger.create({
            trigger: el,
            start: "top 60%",
            end: "bottom 30%",
            onToggle: (st) => {
              timer?.kill();
              if (st.isActive) loop();
            },
          });
        }
      }, el);
    })();
    return () => {
      cancelled = true;
      timer?.kill();
      ctx?.revert();
    };
  }, [pinned, reduce]);

  return (
    <section ref={ref} id="sorted" className="mhp-sorted relative scroll-mt-[88px]">
      <div className="mhp-sorted-screen flex items-center">
        <Wrap className="w-full">
          <div className="grid items-center gap-[clamp(40px,6vw,96px)] min-[1024px]:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
            <div>
              <p data-sorted-eyebrow className="t-eyebrow">
                {content.sorted.label}
              </p>
              <Reveal as="h2" variant="words" className="mt-[18px] t-h2 [text-wrap:balance]">
                {content.sorted.headline}
              </Reveal>
              <p data-sorted-lead className="mt-5 max-w-[560px] t-lead [text-wrap:pretty]">
                {content.sorted.body}
              </p>
              {/* the four states: blocks (one per system in that state), the count, what it means */}
              <ul className="mt-[clamp(28px,3.4vw,44px)] grid gap-x-6 gap-y-5 max-[1023px]:grid-cols-2 min-[1024px]:max-w-[540px]">
                {[0, 1, 2, 3].map((s) => {
                  const count = systems.filter((x) => x.state === s).length;
                  return (
                    <li key={s} data-state-item className="grid grid-cols-[120px_minmax(0,1fr)] items-center gap-5 max-[1023px]:grid-cols-1 max-[1023px]:gap-2.5">
                      <span data-state-bar className="flex gap-1" aria-hidden>
                        {Array.from({ length: Math.max(count, 1) }, (_, i) => (
                          <span key={i} className="h-[18px] flex-1 rounded-[5px]" style={{ background: count ? STATE_FILL[s] : "rgba(28,31,26,.08)" }} />
                        ))}
                      </span>
                      <span>
                        <span className="flex items-baseline gap-2">
                          <span data-count={count} className="mhp-num text-[22px] leading-none text-ink">
                            {count}
                          </span>
                          <span className="text-[15px] font-medium text-ink">{states[s].state}</span>
                        </span>
                        <span className="mt-0.5 block text-[13px] leading-[1.45] text-[#65655F]">{states[s].meaning}</span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
            <div className="mx-auto w-full max-w-[580px] pb-[40px]">
              <div data-deck className="grid">
                {SAMPLE_MARKERS.map((m, k) => (
                  <MarkerCard key={m.name} m={m} states={states} depth={k} />
                ))}
              </div>
            </div>
          </div>
        </Wrap>
      </div>
    </section>
  );
}

/* ---------- FAQ: the questions as the portal's rows ---------- */
/* On a white band: the heading on the left, the questions on the right rising one by one on the way in */
function Faq({ items, moreHref }: { items: readonly FaqItem[]; moreHref: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const sceneRef = useRef<HTMLElement>(null);
  useScene(sceneRef, (el) => {
    sceneIntro(el)
      .from("[data-faq-row]", { y: 16, opacity: 0, duration: 0.5, stagger: 0.07 }, 0.3)
      .from("[data-faq-more]", { y: 12, opacity: 0, duration: 0.5 }, 0.6);
  });
  return (
    <Scene id="faqs" tone="white" full={false} sceneRef={sceneRef}>
      <div className="grid gap-x-16 gap-y-8 min-[1024px]:grid-cols-[minmax(0,.8fr)_minmax(0,1.2fr)]">
        <div>
          <p data-head-eyebrow className="t-eyebrow">
            FAQ
          </p>
          <Reveal as="h2" variant="words" className="mt-[18px] t-h2">
            Frequently asked questions
          </Reveal>
          <a data-faq-more href={moreHref} className="mhp-btn is-ghost is-sm mt-8 max-[1023px]:hidden">
            More frequently asked questions
            <MaterialIcon name="arrow_forward" className="h-[18px] w-[18px]" />
          </a>
        </div>
        <div>
          <ul className="border-t border-[rgba(28,31,26,.1)]">
            {items.map((item, i) => {
              const isOpen = open === i;
              return (
                <li key={item.q} data-faq-row className="border-b border-[rgba(28,31,26,.1)]">
                  <h3 className="m-0">
                    <button type="button" onClick={() => setOpen(isOpen ? null : i)} aria-expanded={isOpen} className="flex w-full items-center gap-6 py-5 text-left max-[600px]:gap-4">
                      <span className="t-title-sm">{item.q}</span>
                      <MaterialIcon name="expand_more" className={`ml-auto h-6 w-6 shrink-0 text-[#65655F] transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`} />
                    </button>
                  </h3>
                  <div className={`grid transition-[grid-template-rows] duration-300 ease-[cubic-bezier(.2,.8,.2,1)] ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                    <div className="overflow-hidden">
                      <p className="max-w-[640px] pb-6 pr-10 t-body max-[600px]:pr-0">{item.a}</p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
          <a href={moreHref} className="mhp-btn is-ghost is-sm mt-6 min-[1024px]:hidden">
            More frequently asked questions
            <MaterialIcon name="arrow_forward" className="h-[18px] w-[18px]" />
          </a>
        </div>
      </div>
    </Scene>
  );
}

/* ---------- the plan: the portal's "Your day" cards, then the everyday features ---------- */
/* a card's top line: an icon tile and its name */
function TileHead({ icon, children }: { icon: IconName; children: ReactNode }) {
  return (
    <p className="flex items-center gap-3 text-[15px] font-medium text-ink">
      <Icon name={icon} className="!h-9 !w-9 !rounded-[10px]" />
      {children}
    </p>
  );
}

/* What to do next, on a white band: the head, the day's four cards (eat and move share one), and under a hairline
   the four everyday features in a plain row. On the way in the cards rise one after another and their icons pop;
   the features follow as they reach the screen */
function Plan({ content, onJoin }: { content: MyHealthContent; onJoin: Join }) {
  const [supplements, wearables, family, consultations, recheck, upload] = content.everyday;
  const features: { item: typeof wearables; icon: IconName; action?: string }[] = [
    { item: wearables, icon: "watch", action: "Connect your device" },
    { item: family, icon: "family_restroom" },
    { item: consultations, icon: "stethoscope", action: "Book a consult" },
    { item: upload, icon: "upload_file", action: "Upload reports" },
  ];
  const sceneRef = useRef<HTMLElement>(null);
  useScene(sceneRef, (el) => {
    sceneIntro(el)
      .from("[data-day-tile]", { y: 40, opacity: 0, duration: 0.8, stagger: 0.1 }, 0.35)
      .from("[data-day-tile] .mhp-ico", { scale: 0.6, opacity: 0, duration: 0.6, stagger: 0.06, ease: "back.out(2)" }, 0.6);
    gsap.from("[data-feature]", { y: 30, opacity: 0, duration: 0.7, stagger: 0.1, ease: "power3.out", scrollTrigger: { trigger: "[data-features]", start: "top 82%", once: true } });
  });
  return (
    <Scene id="plan" tone="white" sceneRef={sceneRef}>
      <Head label={content.plan.label} title={content.plan.headline} body={content.plan.body} className="max-w-[760px]" />
      <div className="mt-[clamp(36px,4.4vw,56px)] grid gap-4 min-[700px]:grid-cols-2 min-[1100px]:grid-cols-4">
        <div data-day-tile className="mhp-tile flex flex-col min-[700px]:col-span-2">
          <p className="mhp-eyebrow">{content.eatMove.label}</p>
          <div className="mt-5 grid flex-1 gap-6 min-[520px]:grid-cols-2">
            <div>
              <TileHead icon="restaurant">Eat</TileHead>
              <p className="mt-3 mhp-body">{content.eatMove.eat}</p>
            </div>
            <div>
              <TileHead icon="directions_run">Move</TileHead>
              <p className="mt-3 mhp-body">{content.eatMove.move}</p>
            </div>
          </div>
        </div>
        <div data-day-tile className="mhp-tile flex flex-col">
          <TileHead icon="medication">{supplements.label}</TileHead>
          <h3 className="mt-5 mhp-h4">{supplements.headline}</h3>
          <p className="mt-2 mhp-body">{supplements.body}</p>
          {supplements.finePrint && <p className="mt-3 text-[12px] leading-[1.5] text-[#65655F]">{supplements.finePrint}</p>}
        </div>
        <div data-day-tile className="mhp-tile flex flex-col">
          <TileHead icon="event_repeat">{recheck.label}</TileHead>
          <h3 className="mt-5 mhp-h4">{recheck.headline}</h3>
          <p className="mt-2 mhp-body">{recheck.body}</p>
          <div className="mt-auto pt-6">
            <button type="button" onClick={onJoin} className="mhp-btn is-ghost is-sm w-full">
              Set reminders
            </button>
          </div>
        </div>
      </div>
      <ul data-features className="mt-[clamp(48px,6vw,80px)] grid gap-x-8 gap-y-10 border-t border-[rgba(28,31,26,.08)] pt-[clamp(36px,4.4vw,56px)] min-[700px]:grid-cols-2 min-[1100px]:grid-cols-4">
        {features.map(({ item, icon, action }) => (
          <li key={item.label} data-feature className="flex flex-col">
            <Icon name={icon} className="!h-11 !w-11 !rounded-[13px]" />
            <p className="mt-5 mhp-eyebrow !text-[11px]">{item.label}</p>
            <h3 className="mt-2 mhp-h4">{item.headline}</h3>
            <p className="mt-2 mhp-body">{item.body}</p>
            {action && (
              <button type="button" onClick={onJoin} className="mhp-btn is-ghost is-sm mt-5 self-start">
                {action}
              </button>
            )}
          </li>
        ))}
      </ul>
    </Scene>
  );
}

/* the roadmap score: dots round a ring on the portal's misty hills, filled to 71 as the number counts */
const RING_DOTS = 72;
function ScoreRing() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-15% 0px" });
  const score = useCountUp(71, 40, inView, 1800);
  const lit = Math.round((score / 100) * RING_DOTS);
  return (
    <div ref={ref} data-score className="relative grid aspect-[16/10] w-full place-items-center overflow-hidden rounded-[22px] bg-[#ECEBE7]">
      <div data-score-img aria-hidden className="mhp-score-img" />
      <svg viewBox="0 0 220 220" className="absolute left-1/2 top-[46%] h-[78%] -translate-x-1/2 -translate-y-1/2" aria-hidden>
        {Array.from({ length: RING_DOTS }, (_, i) => {
          const a = (i / RING_DOTS) * Math.PI * 2 - Math.PI / 2;
          const on = i < lit;
          return <circle key={i} cx={+(110 + Math.cos(a) * 96).toFixed(2)} cy={+(110 + Math.sin(a) * 96).toFixed(2)} r={on ? 3.2 : 1.6} fill={on ? "#5D6F55" : "#AEADA8"} fillOpacity={on ? 0.55 + (i % 5) * 0.09 : 0.6} />;
        })}
      </svg>
      <div className="relative -mt-[6%] text-center">
        <p className="mhp-num text-[clamp(52px,5.6vw,72px)] leading-none text-ink">{score}</p>
        <p className="mt-2 text-[11px] font-semibold uppercase tracking-[.16em] text-[#5E4A29]">out of 100</p>
      </div>
    </div>
  );
}

/* the genetics products, only those the visitor's region offers */
function GeneticsRows() {
  const { country } = useRegion();
  const items = [
    { name: "DNA Decoder", href: "/dna-decoder", icon: "genetics" as IconName },
    { name: "MedMatch", href: "/medmatch", icon: "prescriptions" as IconName },
  ].filter((p) => !hiddenInRegion(p.href, country));
  if (!items.length) return null;
  return (
    <ul className="mt-6 border-t border-[rgba(28,31,26,.08)]">
      {items.map((p) => (
        <li key={p.name} data-gen-row className="border-b border-[rgba(28,31,26,.08)]">
          <a href={p.href} className="group flex items-center gap-4 py-4">
            <Icon name={p.icon} />
            <span className="flex-1 text-[15px] font-medium text-ink">{p.name}</span>
            <MaterialIcon name="arrow_forward" className="h-5 w-5 text-ink transition-transform duration-300 group-hover:translate-x-1" />
          </a>
        </li>
      ))}
    </ul>
  );
}

/* The longevity roadmap and genetics, on the mist: two of the portal's cards side by side. On the way in they
   rise in turn, the score's picture opens out as its dots light up to 71, the genetics rows slide in; the hills
   drift a little against the scroll */
function ScoreAndGenetics({ content, onJoin }: { content: MyHealthContent; onJoin: Join }) {
  const sceneRef = useRef<HTMLElement>(null);
  useScene(sceneRef, (el) => {
    const tl = gsap.timeline({ defaults: { ease: "power3.out" }, scrollTrigger: { trigger: el, start: "top 72%", once: true } });
    tl.from("[data-rg-tile]", { y: 50, opacity: 0, duration: 0.9, stagger: 0.14 }, 0)
      .fromTo("[data-score]", { clipPath: "inset(10% 10% 10% 10% round 26px)" }, { clipPath: "inset(0% 0% 0% 0% round 22px)", duration: 1.1, ease: "power3.inOut" }, 0.3);
    if (el.querySelector("[data-gen-row]")) tl.from("[data-gen-row]", { x: 24, opacity: 0, duration: 0.6, stagger: 0.1 }, 0.65);
    gsap.fromTo("[data-score-img]", { yPercent: -4 }, { yPercent: 4, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
  });
  return (
    <Scene id="roadmap" sceneRef={sceneRef}>
      <div className="grid gap-4 min-[1024px]:grid-cols-2">
        <div data-rg-tile className="mhp-tile flex flex-col !p-[clamp(16px,2.8vw,40px)]">
          <TileHead icon="trending_up">{content.roadmap.label}</TileHead>
          <h3 className="mt-6 mhp-h3">{content.roadmap.headline}</h3>
          <p className="mt-3 mhp-body">{content.roadmap.body}</p>
          <div className="mt-6">
            <ScoreRing />
          </div>
          <button type="button" onClick={onJoin} className="mhp-link mt-5 self-start">
            View your roadmap
          </button>
        </div>
        <div data-rg-tile className="mhp-tile flex flex-col !p-[clamp(16px,2.8vw,40px)]">
          <TileHead icon="genetics">{content.genetics.label}</TileHead>
          <h3 className="mt-6 mhp-h3">{content.genetics.headline}</h3>
          <p className="mt-3 mhp-body">{content.genetics.body}</p>
          <GeneticsRows />
        </div>
      </div>
    </Scene>
  );
}

export function MyHealthExperience({ content }: { content: MyHealthContent }) {
  const { name, stage, save } = useVisitorName();
  /* Subscribe (and every member-only action below it) opens the Initial / Premium chooser */
  const [subscribeOpen, setSubscribeOpen] = useState(false);
  const join = () => setSubscribeOpen(true);
  /* a hash landing (/myhealth#faqs) settles again once the page has hydrated: phones switch from the
     server's wide layout to their own, and the site's smooth scroll-behavior turns the browser's own jump
     into an animation that can finish after the first correction, so it is made three times (a correct
     position makes the later ones no-ops) */
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id) return;
    const align = () => document.getElementById(id)?.scrollIntoView({ block: "start", behavior: "instant" });
    const timers = [350, 1000, 2000].map((ms) => window.setTimeout(align, ms));
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, []);
  /* nothing scrolls while the question is up */
  useEffect(() => {
    if (stage !== "ask") return;
    const lenis = (window as unknown as { lenis?: { stop: () => void; start: () => void } }).lenis;
    lenis?.stop();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
      lenis?.start();
    };
  }, [stage]);
  return (
    <div id="top" className={`mh-portal ${membershipDisplay.variable}`}>
      <AnimatePresence>{stage === "ask" && <OpeningMoment copy={content.prompt} onSave={save} />}</AnimatePresence>
      {/* the hero card in the site's own page width and gutters, lined up with the header and the footer */}
      <Wrap className="pt-3">
        <Hero name={name} content={content} onJoin={join} />
      </Wrap>
      <SortedMarkers content={content} />
      <Systems name={name} content={content} />
      <BiologicalAge name={name} content={content} />
      <Plan content={content} onJoin={join} />
      <ScoreAndGenetics content={content} onJoin={join} />
      <Faq items={content.faqs.slice(0, content.faqsOnPage)} moreHref="/faqs#myhealth" />
      <SubscribeChooser open={subscribeOpen} onClose={() => setSubscribeOpen(false)} />
    </div>
  );
}
