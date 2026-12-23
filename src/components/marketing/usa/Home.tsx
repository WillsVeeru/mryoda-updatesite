"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { animate, motion, useAnimationFrame, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "framer-motion";
import gsap from "gsap";
import Reveal from "../Reveal";
import { Logo } from "../Chrome";
import { ArrowRight, Check, LeafMark, Search } from "../ui";
import { useCart } from "../CartProvider";
import { useRegion } from "@/context/region.context";
import { TESTS as CATALOG, CONDITIONS, getPrice, searchScore, testsFor } from "@/lib/shop-data";
import { DNA_CATALOG_PRODUCTS } from "@/lib/dna-data";
import { PGX_CATALOG_TESTS } from "@/lib/medmatch-data";
import { Wrap, Section, SectionHead, Label } from "../Shared";
import { beginNavigation } from "@/lib/route-loader-boot";
import { MyHealthPreview as SharedMyHealthPreview } from "../MyHealthPreview";
import { AddToCartButton } from "../AddToCart";

/* ---------- Hero search: symptoms → tests, conditions → packages, names → products ---------- */
function HeroSearch() {
  const { country } = useRegion();
  const [q, setQ] = useState("");
  const [focus, setFocus] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!focus) return;
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setFocus(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFocus(false);
    };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [focus]);

  const s = q.trim().toLowerCase();
  const regional = useMemo(() => testsFor(country), [country]);
  /* test-name / marker matches → product rows, ranked by the shared search scorer */
  const tests = useMemo(() => {
    if (s.length < 2) return [];
    return regional
      .map((t) => [t, searchScore(t, s)] as const)
      .filter(([, sc]) => sc > 0)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([t]) => t);
  }, [regional, s]);
  /* symptom / condition matches → a filtered catalog search */
  const topics = useMemo(() => {
    if (s.length < 2) return [];
    const hits: string[] = [];
    for (const c of CONDITIONS) if (c.toLowerCase().includes(s)) hits.push(c);
    for (const t of regional)
      for (const tag of t.tags) if (tag.includes(s) && !hits.some((h) => h.toLowerCase() === tag)) hits.push(tag);
    return [...new Set(hits)].slice(0, 4);
  }, [regional, s]);

  const go = (term: string) => {
    if (!term.trim()) return;
    beginNavigation();
    window.location.href = `/shop-tests?q=${encodeURIComponent(term.trim())}`;
  };
  const open = focus && s.length >= 2;

  return (
    <div ref={ref} className="relative mx-auto mt-9 w-full max-w-[620px] max-[600px]:mt-7">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          go(q);
        }}
        className="flex h-16 items-center gap-3 rounded-full border border-white/60 bg-white/60 pl-6 pr-2 shadow-[inset_0_1px_0_rgba(255,255,255,.7),0_20px_54px_-14px_rgba(6,18,13,.55)] backdrop-blur-xl backdrop-saturate-150 transition-colors focus-within:border-white/90 focus-within:bg-white/70 max-[600px]:h-14 max-[600px]:pl-5"
      >
        <Search className="h-5 w-5 shrink-0 text-ink-2" />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onFocus={() => setFocus(true)}
          placeholder="What would you like to know?"
          aria-label="Search symptoms, conditions or tests"
          className="h-full min-w-0 flex-1 bg-transparent font-16 text-ink outline-none [&::-webkit-search-cancel-button]:hidden placeholder:text-ink-2/80"
        />
        <button
          type="submit"
          aria-label="Search"
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand text-white transition-all duration-200 hover:bg-[#2a9d40] active:scale-95 max-[600px]:h-10 max-[600px]:w-10"
        >
          <ArrowRight className="h-[18px] w-[18px]" />
        </button>
      </form>

      {/* auto-suggest dropdown */}
      {open && (
        <div className="absolute inset-x-0 top-[calc(100%+10px)] z-30 overflow-hidden rounded-[22px] border border-white/50 bg-white/80 text-left shadow-[inset_0_1px_0_rgba(255,255,255,.6),0_34px_90px_-22px_rgba(6,18,13,.55)] backdrop-blur-2xl backdrop-saturate-150">
          {topics.length > 0 && (
            <div className="px-2 pt-2">
              <p className="px-3 pb-1 pt-2 text-[11px] font-[700] uppercase tracking-[.1em] text-muted-2">Symptoms & conditions</p>
              {topics.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => go(term)}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-brand/10"
                >
                  <span aria-hidden className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand/10 text-accentink">
                    <Search className="h-3.5 w-3.5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-14 font-[600] capitalize text-ink">{term}</span>
                    <span className="block font-12 text-muted">See matching tests & packages</span>
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-muted-2" />
                </button>
              ))}
            </div>
          )}
          {tests.length > 0 && (
            <div className="px-2 pb-2 pt-1">
              <p className="px-3 pb-1 pt-2 text-[11px] font-[700] uppercase tracking-[.1em] text-muted-2">Tests & packages</p>
              {tests.map((t) => {
                const { price } = getPrice(t, country);
                return (
                  <div key={t.slug} className="group flex items-center rounded-xl transition-colors hover:bg-brand/10">
                    <a href={t.href} className="flex min-w-0 flex-1 items-center gap-3 rounded-xl px-3 py-2.5">
                      <span aria-hidden className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-emerald text-white">
                        <Check className="h-3.5 w-3.5" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-14 font-[600] text-ink">{t.name}</span>
                        <span className="block font-12 text-muted">
                          {t.kind === "panel" ? `Package · ${t.markers.length} tests` : t.cat}
                        </span>
                      </span>
                      <span className="shrink-0 font-14 font-[600] text-ink tabular-nums">{price}</span>
                    </a>
                    <AddToCartButton slug={t.slug} name={t.name} size={32} className="mr-2 ml-2" />
                  </div>
                );
              })}
            </div>
          )}
          {topics.length === 0 && tests.length === 0 && (
            <p className="px-5 py-4 font-14 text-muted">
              No matches for &ldquo;{q}&rdquo;. Try &ldquo;fatigue&rdquo;, &ldquo;thyroid&rdquo; or &ldquo;vitamin d&rdquo;.
            </p>
          )}
          <button
            type="button"
            onClick={() => go(q)}
            className="flex w-full items-center justify-between border-t border-black/[.06] bg-white/40 px-5 py-3 font-13 font-[600] text-accentink transition-colors hover:bg-brand/10"
          >
            Search all tests for &ldquo;{q}&rdquo;
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}

/* ---------- Hero ---------- */
/* category tiles under the hero search: name + count + one-line hook, deep-linking
   into the shop catalog pre-filtered to that category */
/* DNA Decoder cards (Cancer Screening, DNA Decoder) are left out while the USA does not offer it */
const HERO_CATS: readonly { name: string; tagline: string; href: string; image: string }[] = [
  {
    name: "Heart Health",
    tagline: "Cholesterol, inflammation and the ratios that catch heart trouble while it's still early.",
    href: "/shop-tests?cat=" + encodeURIComponent("Heart & metabolic"),
    image: "/hearthealth.jpg",
  },
  {
    name: "Hormones & Thyroid",
    tagline: "Tired, moody or gaining weight? Your thyroid and hormone levels often explain what you're feeling.",
    href: "/shop-tests?cat=" + encodeURIComponent("Hormones & thyroid"),
    image: "/prod-thyroid.jpg",
  },
  {
    name: "Yodaara",
    tagline: "Root-cause diagnostics for autism and developmental health, from first assessment to ongoing care.",
    href: "/yodaara",
    image: "/yodaara.jpg",
  },
];
const HERO_LOOP = [...HERO_CATS, ...HERO_CATS, ...HERO_CATS];
export function HomeHero() {
  const heroRef = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  // parallax: track the hero from the moment it fills the viewport until it has
  // scrolled fully out, and drift the photo down as we go so the background
  // travels slower than the page and reveals more of the frame on the way out.
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const driftY = useTransform(scrollYProgress, [0, 1], ["0%", "9%"]);
  const imgY = reduce ? "0%" : driftY;
  return (
    // full-viewport, photography-led hero: brand line + commerce entry (search, category rail).
    // z-30 + visible overflow so the search dropdown can float past the section edge.
    <section ref={heroRef} id="home-hero" className="relative isolate z-30 font-hero -mt-[5rem] flex min-h-[100svh] flex-col bg-[#151716] max-[600px]:-mt-[4.75rem]">
      {/* photo layer, clipped on its own so the parallax overscan never spills past the
          section while the section itself keeps visible overflow for the search dropdown.
          the image is oversized (128% tall, offset up) to leave travel room for the drift. */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <motion.img
          src="/happyfam.webp"
          srcSet="/happyfam-mobile.webp 1280w, /happyfam.webp 1535w"
          sizes="100vw"
          fetchPriority="high"
          alt="A happy family together outdoors"
          style={{ y: imgY }}
          className="absolute left-0 top-[-14%] h-[128%] w-full object-cover object-[center_28%] will-change-transform max-[600px]:object-[74%_30%]"
        />
        {/* scrim: a single neutral charcoal grade — darker at the ends for the nav and the
            card rail, light in the middle so the photo stays visible. no color wash, so the
            image keeps its natural tones; text-shadows carry the copy's legibility. */}
        <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgba(21,23,22,.62)_0%,rgba(21,23,22,.34)_38%,rgba(21,23,22,.3)_62%,rgba(21,23,22,.8)_100%)]" />
      </div>

      {/* copy + search, centered */}
      <Wrap className="flex w-full flex-1 flex-col items-center justify-center pb-10 pt-[150px] text-center max-[900px]:pt-[132px] max-[600px]:pb-8 max-[600px]:pt-[116px] [@media(min-height:661px)_and_(max-height:820px)]:pb-4 [@media(min-height:661px)_and_(max-height:820px)]:pt-[108px] [@media(min-height:581px)_and_(max-height:660px)]:pb-2 [@media(min-height:581px)_and_(max-height:660px)]:pt-[92px] [@media(max-height:580px)]:pb-1 [@media(max-height:580px)]:pt-[76px]">
        <h1 className="font-64 font-[600] leading-[1.02] tracking-[-.04em] text-white [text-shadow:0_2px_30px_rgba(0,0,0,.55)] [@media(min-height:661px)_and_(max-height:820px)]:font-48">Know before you feel it.</h1>
        <p className="mx-auto mt-7 [@media(min-height:661px)_and_(max-height:820px)]:mt-4 [@media(max-height:580px)]:hidden max-w-[560px] font-18 leading-[1.65] tracking-[-.012em] text-white/85 [text-shadow:0_1px_18px_rgba(0,0,0,.55)]">
          By the time your body sends a warning, the numbers have been moving for years. 60+ biomarkers across your
          blood, hormones and metabolism. Measured, explained and tracked. Results in about a day.
        </p>
        <div className="w-full">
          <HeroSearch />
        </div>
      </Wrap>

      <div>
        <CategoryDock />
      </div>
    </section>
  );
}

/* the hero's category rail: slim vertical frosted-glass cards drifting right-to-left,
   magnifying under the cursor like the macOS dock (distance-based framer springs) */
function CategoryDock() {
  const mouseX = useMotionValue(Infinity);
  /* the rail is a motion-driven infinite loop: it auto-drifts right-to-left, and panning
     (touch or mouse) moves it manually in either direction — the loop wraps seamlessly */
  const baseX = useMotionValue(0);
  const halfRef = useRef<HTMLDivElement>(null);
  const [half, setHalf] = useState(0);
  const pausedRef = useRef(false);
  const panningRef = useRef(false);
  const panMoved = useRef(0);

  useEffect(() => {
    const measure = () => setHalf(halfRef.current?.offsetWidth ?? 0);
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  useAnimationFrame((_, delta) => {
    if (pausedRef.current || panningRef.current || !half) return;
    baseX.set(baseX.get() - 0.04 * delta); // calm drift ≈ 40px/s
  });

  const x = useTransform(baseX, (v) => {
    if (!half) return 0;
    return ((v % half) + half) % half - half; // wrap into (-half, 0] so the two halves hand over invisibly
  });

  /* arrow-button navigation: tween the rail one card in either direction.
     Hovering the dock already pauses the auto-drift, so the tween runs clean. */
  const stepBy = (dir: 1 | -1) => {
    pausedRef.current = true;
    animate(baseX, baseX.get() + dir * 440, { duration: 0.5, ease: [0.22, 1, 0.36, 1] });
  };

  return (
    <div
      className="group/dock relative pb-8 max-[600px]:pb-6 [@media(min-height:661px)_and_(max-height:820px)]:pb-3 [@media(min-height:581px)_and_(max-height:660px)]:pb-2"
      onMouseEnter={() => (pausedRef.current = true)}
      onMouseLeave={() => (pausedRef.current = false)}
    >
      {/* no mask-image here: it would form a backdrop root and kill the cards' frosted blur.
          generous top padding gives the dock-magnified card room to grow without clipping. */}
      <motion.div
        onMouseMove={(e) => mouseX.set(e.clientX)}
        onMouseLeave={() => mouseX.set(Infinity)}
        onPanStart={() => {
          panningRef.current = true;
          panMoved.current = 0;
        }}
        onPan={(_, info) => {
          panMoved.current += Math.abs(info.delta.x);
          baseX.set(baseX.get() + info.delta.x);
        }}
        onPanEnd={() => (panningRef.current = false)}
        onClickCapture={(e) => {
          // a drag that travelled shouldn't fire the card link on release
          if (panMoved.current > 8) {
            e.preventDefault();
            e.stopPropagation();
            panMoved.current = 0;
          }
        }}
        className="cursor-grab overflow-hidden pb-12 pt-20 max-[600px]:pb-6 max-[600px]:pt-10 [touch-action:pan-y] active:cursor-grabbing [@media(min-height:661px)_and_(max-height:820px)]:pb-7 [@media(min-height:661px)_and_(max-height:820px)]:pt-12 [@media(min-height:581px)_and_(max-height:660px)]:pb-5 [@media(min-height:581px)_and_(max-height:660px)]:pt-9 [@media(max-height:580px)]:pb-3 [@media(max-height:580px)]:pt-6"
      >
        <motion.div style={{ x }} className="flex w-max items-stretch">
          <div ref={halfRef} className="flex shrink-0 items-stretch gap-4 pr-4">
            {HERO_LOOP.map((c, i) => (
              <DockCard key={`${c.name}-${i}`} c={c} mouseX={mouseX} />
            ))}
          </div>
          <div aria-hidden className="flex shrink-0 items-stretch gap-4 pr-4">
            {HERO_LOOP.map((c, i) => (
              <DockCard key={`${c.name}-${i}`} c={c} mouseX={mouseX} hidden />
            ))}
          </div>
        </motion.div>
      </motion.div>
      {/* edge vignettes stand in for the mask, fading the rail out at both ends. they use the
          scrim's neutral charcoal with an eased multi-stop ramp (no visible banding), and a
          vertical mask melts their top and bottom edges so they never read as a hard slab
          over the photo — just a soft darkening the cards drift into. */}
      <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 w-72 bg-[linear-gradient(90deg,rgba(21,23,22,.8)_0%,rgba(21,23,22,.52)_28%,rgba(21,23,22,.24)_58%,transparent_100%)] [mask-image:linear-gradient(180deg,transparent_0%,#000_30%,#000_70%,transparent_100%)] max-[600px]:w-20" />
      <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 w-72 bg-[linear-gradient(270deg,rgba(21,23,22,.8)_0%,rgba(21,23,22,.52)_28%,rgba(21,23,22,.24)_58%,transparent_100%)] [mask-image:linear-gradient(180deg,transparent_0%,#000_30%,#000_70%,transparent_100%)] max-[600px]:w-20" />
      {/* hover arrows: step the rail one card left / right */}
      <button
        type="button"
        aria-label="Previous cards"
        onClick={() => stepBy(1)}
        className="absolute left-5 top-[54%] z-20 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/95 text-ink shadow-[0_10px_28px_-10px_rgba(10,25,20,.5)] opacity-0 transition-opacity duration-200 hover:bg-white group-hover/dock:opacity-100 max-[900px]:hidden"
      >
        <ArrowRight className="h-[18px] w-[18px] rotate-180" />
      </button>
      <button
        type="button"
        aria-label="Next cards"
        onClick={() => stepBy(-1)}
        className="absolute right-5 top-[54%] z-20 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/95 text-ink shadow-[0_10px_28px_-10px_rgba(10,25,20,.5)] opacity-0 transition-opacity duration-200 hover:bg-white group-hover/dock:opacity-100 max-[900px]:hidden"
      >
        <ArrowRight className="h-[18px] w-[18px]" />
      </button>
    </div>
  );
}

function DockCard({ c, mouseX, hidden }: { c: (typeof HERO_CATS)[number]; mouseX: MotionValue<number>; hidden?: boolean }) {
  const ref = useRef<HTMLAnchorElement>(null);
  // distance from the cursor to this card's center; neighbours swell a little, the hovered card the most
  const distance = useTransform(mouseX, (x: number) => {
    const b = ref.current?.getBoundingClientRect();
    return b ? x - b.x - b.width / 2 : Infinity;
  });
  const scale = useSpring(useTransform(distance, [-300, 0, 300], [1, 1.16, 1]), {
    mass: 0.1,
    stiffness: 170,
    damping: 14,
  });
  const lift = useSpring(useTransform(distance, [-300, 0, 300], [0, -10, 0]), {
    mass: 0.1,
    stiffness: 170,
    damping: 14,
  });
  /* circular travel, GSAP-driven: each card rides the rim of a true circle
     (radius ~3.8 viewport widths), dipping by the circle's sagitta and tilting
     tangent to it. A light lerp on the ticker keeps the motion buttery. */
  const arcRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = arcRef.current;
    if (!el) return;
    const setY = gsap.quickSetter(el, "y", "px");
    const setRot = gsap.quickSetter(el, "rotation", "deg");
    let y = 0;
    let rot = 0;
    const tick = () => {
      const b = el.getBoundingClientRect();
      const vw = window.innerWidth;
      const R = Math.max(vw * 3.8, 2400);
      const n = Math.max(-R * 0.9, Math.min(R * 0.9, b.x + b.width / 2 - vw / 2));
      const targetY = R - Math.sqrt(R * R - n * n); // sagitta: true circular dip
      const targetRot = (Math.asin(n / R) * 180) / Math.PI; // tangent to the rim
      y += (targetY - y) * 0.25;
      rot += (targetRot - rot) * 0.25;
      setY(y);
      setRot(rot);
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, []);
  return (
    <div ref={arcRef} className="flex shrink-0 will-change-transform [transform-origin:50%_100%]">
      <motion.a
        ref={ref}
        href={c.href}
      tabIndex={hidden ? -1 : undefined}
      draggable={false}
      style={{ scale, y: lift, transformOrigin: "50% 100%" }}
      className="group relative flex w-[424px] shrink-0 flex-col overflow-hidden rounded-[24px] [@media(min-height:661px)_and_(max-height:820px)]:w-[376px] [@media(min-height:581px)_and_(max-height:660px)]:w-[336px] border border-white/20 bg-[#151716]/35 p-6 [@media(min-height:661px)_and_(max-height:820px)]:p-5 [@media(min-height:581px)_and_(max-height:660px)]:p-4 shadow-[inset_0_1px_0_rgba(255,255,255,.22),0_18px_44px_-24px_rgba(0,0,0,.7)] backdrop-blur-xl backdrop-saturate-[.75] transition-colors duration-200 hover:z-10 hover:border-white/45 hover:bg-brand/10 max-[600px]:w-[300px]"
    >
      {/* the glass is the explore-banner card recipe (same tint, blur and saturation); the
          relevant photo sits inside it, linear-faded so the tint still reads as one surface */}
      <span aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <span
          className="absolute inset-0 bg-cover bg-center opacity-40 mix-blend-luminosity [mask-image:linear-gradient(100deg,transparent_36%,#000_82%)]"
          style={{ backgroundImage: `url(${c.image})` }}
        />
      </span>
      <span className="font-22 font-[600] leading-[1.15] tracking-[-.02em] text-white">{c.name}</span>
      <span className="mt-2 block font-15 leading-[1.5] text-white/70">{c.tagline}</span>
      <span className="flex-1" />
      <span className="mt-5 flex justify-end">
        <span className="grid h-9 w-9 place-items-center rounded-full border border-white/20 text-white/85 transition-colors duration-200 group-hover:border-brand-bright/60 group-hover:bg-brand/25 group-hover:text-brand-bright">
          <ArrowRight className="h-4 w-4" />
        </span>
      </span>
    </motion.a>
    </div>
  );
}

/* ---------- Featured tests (four panel cards right under the hero) ---------- */
/* tiny icons for the pastel meta chips */
const DropIcon = ({ className = "h-3.5 w-3.5" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
    <path d="M12 3s6 6.7 6 10.7a6 6 0 0 1-12 0C6 9.7 12 3 12 3Z" />
  </svg>
);
const ClockIcon = ({ className = "h-3.5 w-3.5" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7.5V12l3 2" />
  </svg>
);
const FEATURED: readonly { slug: string; title: string; img: string; copy: string; count: string }[] = [
  {
    slug: "complete-wellness",
    title: "Full Body Check",
    img: "/fullbody.jpg",
    copy: "Most people wait until something feels wrong. This panel catches what's changing before you notice. Blood cells, liver, kidneys, cholesterol, thyroid, blood sugar, iron, inflammation, and 50 more markers. One draw. The full picture.",
    count: "60+",
  },
  {
    slug: "heart-health-panel",
    title: "Heart Health Check",
    img: "/hearthealth.jpg",
    copy: "Heart disease is the number one killer in America, and it doesn't warn you. This panel measures what your heart can't tell you on its own: cholesterol ratios, cardiac inflammation, and the markers cardiologists actually track between visits.",
    count: "10",
  },
  {
    slug: "womens-wellness-panel",
    title: "Women's Wellness",
    img: "/womanshealth.jpg",
    copy: "Your doctor asks how you feel. This panel shows what's actually happening. Hormones, thyroid function, iron stores, vitamin D, and a complete blood picture. Designed around the questions women bring to appointments and rarely get answered.",
    count: "14",
  },
  {
    slug: "mens-health-panel",
    title: "Men's Wellness",
    img: "/healthyman.jpg",
    copy: "Testosterone doesn't just affect your energy. It affects your heart, your weight, your sleep, and your mood. This panel covers testosterone, prostate health, metabolic markers, and cholesterol. The conversation most men's physicals skip.",
    count: "12",
  },
];
export function FeaturedTests() {
  const { add, openDrawer } = useCart();
  const { country } = useRegion();
  return (
    <Section id="featured" className="!py-[clamp(88px,8.5vw,128px)]">
      <Wrap>
        <div className="grid grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-x-[clamp(48px,6vw,112px)] gap-y-14 max-[1000px]:grid-cols-1">
          {/* editorial column: stays put while the panels scroll past it */}
          <div className="relative">
            <div className="sticky top-[132px] max-[1000px]:static">
              <Reveal variant="fade">
                <Label>Start here</Label>
              </Reveal>
              <Reveal as="h2" variant="words" className="mt-7 max-w-[520px] font-64 font-semibold leading-[.98] tracking-[-.045em] text-ink max-[600px]:font-40">
                Featured tests
              </Reveal>
              <Reveal delay={160}>
                <p className="mt-8 max-w-[400px] font-18 leading-[1.6] tracking-[-.01em] text-muted">
                  The four panels members book first, each physician-authorized with plain-language results.
                </p>
              </Reveal>
              <Reveal delay={280} className="mt-11 max-[1000px]:hidden">
                <a
                  href="/shop-tests"
                  className="group inline-flex items-center gap-2 rounded-full border border-hair-strong bg-white px-7 py-3.5 font-15 font-semibold text-ink shadow-[0_10px_30px_-18px_rgba(10,23,18,.25)] transition-colors hover:border-brand/55 hover:bg-[#ecf7ee]"
                >
                  Explore all tests
                  <ArrowRight className="h-4 w-4 text-accentink transition-transform duration-200 group-hover:translate-x-0.5" />
                </a>
              </Reveal>
            </div>
          </div>

          {/* panels: two columns, the second stepped down for an editorial stagger */}
          <div className="grid grid-cols-2 gap-6 max-[600px]:grid-cols-1">
          {FEATURED.map((f, i) => {
            const t = CATALOG.find((x) => x.slug === f.slug)!;
            const { price } = getPrice(t, country);
            return (
              <Reveal key={f.slug} delay={(i % 2) * 120} parallax={i % 2 === 1 ? 3 : 0} className={`h-full ${i % 2 === 1 ? "mt-20 max-[600px]:mt-0" : ""}`}>
                {/* product card: photo, then name / copy / meta, price pill + Book Now.
                    the surface opens the test page, Book Now stays independently clickable. */}
                <article className="group relative flex h-full flex-col overflow-hidden rounded-[28px] border border-hair bg-white shadow-[0_18px_44px_-30px_rgba(10,23,18,.4)] transition-[transform,box-shadow,border-color] duration-200 ease-[cubic-bezier(.22,.7,.3,1)] hover:-translate-y-[3px] hover:border-[#d6d9d1] hover:shadow-[0_30px_60px_-30px_rgba(10,23,18,.5)]">
                  <div className="relative m-2.5 h-[210px] overflow-hidden rounded-[20px]">
                    <img
                      src={f.img}
                      alt=""
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(.22,.7,.3,1)] group-hover:scale-[1.05]"
                    />
                  </div>
                  <div className="flex flex-1 flex-col px-6 pb-6 pt-3">
                    <h3 className="font-22 font-semibold tracking-[-.02em] text-ink">
                      <a href={t.href} className="after:absolute after:inset-0 after:content-['']">
                        {f.title}
                      </a>
                    </h3>
                    <p className="mt-2.5 flex-1 font-14 leading-[1.55] text-muted">{f.copy}</p>
                    {/* pastel meta chips: biomarker count + turnaround */}
                    <div className="mt-4 flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-card-2 px-2.5 py-1.5 font-12 font-semibold tracking-[-.01em] text-ink-2">
                        <DropIcon /> {f.count} biomarkers
                      </span>
                      <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-card-2 px-2.5 py-1.5 font-12 font-semibold tracking-[-.01em] text-ink-2">
                        <ClockIcon /> Results in 24-48 hrs
                      </span>
                    </div>
                    <div className="mt-4 flex items-center justify-between gap-3 min-[601px]:max-[1100px]:flex-col min-[601px]:max-[1100px]:items-start min-[601px]:max-[1100px]:gap-2.5">
                      <span className="whitespace-nowrap rounded-full bg-card-2 px-4 py-2.5 font-16 font-semibold text-ink tabular-nums">From {price}</span>
                      <button
                        type="button"
                        onClick={() => {
                          add(`shop:${t.slug}`);
                          openDrawer();
                        }}
                        className="relative z-[1] inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-full bg-brand py-2 pl-5 pr-2 text-(length:--clamp-14) font-semibold text-white transition-colors hover:bg-[#2a9d40] active:translate-y-px max-[1300px]:pl-4 max-[1300px]:text-(length:--clamp-13)"
                      >
                        Book Now
                        <span className="grid h-8 w-8 place-items-center rounded-full bg-white/15">
                          <ArrowRight className="h-3.5 w-3.5 -rotate-45" />
                        </span>
                      </button>
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
          </div>
        </div>
        {/* on narrower screens the action follows the panels */}
        <Reveal className="mt-12 hidden justify-center max-[1000px]:flex">
          <a
            href="/shop-tests"
            className="group inline-flex items-center gap-2 rounded-full border border-hair-strong bg-white px-7 py-3.5 font-15 font-semibold text-ink shadow-[0_10px_30px_-18px_rgba(10,23,18,.25)] transition-colors hover:border-brand/55 hover:bg-[#ecf7ee]"
          >
            Explore all tests
            <ArrowRight className="h-4 w-4 text-accentink transition-transform duration-200 group-hover:translate-x-0.5" />
          </a>
        </Reveal>
      </Wrap>
    </Section>
  );
}


/* Shared My Health design with the existing USA wording and membership. */
export function MyHealthPreview() {
  return <SharedMyHealthPreview region="US" />;
}

/* ---------- Why it matters + credentials (approved stats, lab trust strip) ---------- */
const WHY_STATS: readonly { stat: string; label: string }[] = [
  { stat: "80%", label: "of people with prediabetes don't know they have it. A simple blood sugar panel can catch it early." },
  { stat: "33 sec", label: "One person dies from cardiovascular disease every 33 seconds worldwide. A lipid panel is a simple first look at your risk." },
  { stat: "Up to 60%", label: "of people with a thyroid disorder may be undiagnosed. Persistent fatigue or weight changes aren't always just stress." },
  { stat: "Years", label: "Routine blood work can flag changes long before symptoms appear, often years ahead." },
];
/* credential badge glyphs, shared by the US and India lists */
const CRED_ICONS = {
  shield: (
    <>
      <path d="M12 3 5 5.8v5.4c0 4.3 2.9 7.4 7 8.8 4.1-1.4 7-4.5 7-8.8V5.8L12 3Z" />
      <path d="m9 11.5 2.2 2.2 4.3-4.3" />
    </>
  ),
  lock: (
    <>
      <rect x="5" y="10.5" width="14" height="9.5" rx="2.2" />
      <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
    </>
  ),
  physician: (
    <>
      <circle cx="10" cy="8" r="3.4" />
      <path d="M4 20c.6-3.3 3-5 6-5 1.2 0 2.3.25 3.2.75" />
      <path d="m14.5 17.5 2 2 3.5-4" />
    </>
  ),
  medal: (
    <>
      <circle cx="12" cy="9" r="5.5" />
      <path d="m8.8 13.5-1.3 7 4.5-2.6 4.5 2.6-1.3-7" />
    </>
  ),
} as const;
const CREDENTIALS: readonly { title: string; copy: string; icon: React.ReactNode }[] = [
  {
    title: "CLIA Accredited",
    copy: "Certified by the Centers for Medicare & Medicaid Services. The same standard your hospital lab meets.",
    icon: CRED_ICONS.shield,
  },
  {
    title: "HIPAA Compliant",
    copy: "Your results are encrypted and visible only to you and the reviewing physician. Never sold, never shared.",
    icon: CRED_ICONS.lock,
  },
  {
    title: "Physician-Reviewed Results",
    copy: "A licensed physician authorizes every order and reviews every report before it reaches you.",
    icon: CRED_ICONS.physician,
  },
  {
    title: "CAP Accredited",
    copy: "College of American Pathologists accreditation, the benchmark for laboratory quality programs.",
    icon: CRED_ICONS.medal,
  },
];
/* India runs on Indian lab standards: NABL and ISO 15189 instead of CLIA and CAP,
   with privacy framed by the DPDP Act rather than HIPAA */
const CREDENTIALS_IN: readonly { title: string; copy: string; icon: React.ReactNode }[] = [
  {
    title: "NABL Accredited",
    copy: "Certified by the National Accreditation Board for Testing and Calibration Laboratories, the standard leading Indian hospital labs meet.",
    icon: CRED_ICONS.shield,
  },
  {
    title: "ISO 15189 Certified",
    copy: "The international quality standard for medical laboratories, covering every step from sample handling to reporting.",
    icon: CRED_ICONS.medal,
  },
  {
    title: "Your data stays private",
    copy: "Encrypted results visible only to you and the reviewing physician, in line with India's DPDP Act.",
    icon: CRED_ICONS.lock,
  },
];
/* a stat like "Up to 60%" split into prefix, digits and suffix so only the digits count up */
function StatNumber({ value }: { value: string }) {
  const m = value.match(/^(.*?)(\d+)(.*)$/);
  if (!m) return <>{value}</>;
  return (
    <>
      {m[1]}
      <span data-stat-num={m[2]}>{m[2]}</span>
      {m[3]}
    </>
  );
}
/* small looping infographics beside each stat: markup shows the resting state, GSAP loops from it */
const IG_GREEN = "#35B34A";
const IG_LIGHT = "#DDF0E2";
const IG_BAR_H = [22, 30, 26, 36, 32, 40, 28, 34, 24, 30] as const;
function WhyGraphic({ kind }: { kind: number }) {
  const cls = "h-14 w-[180px] shrink-0 overflow-visible max-[600px]:h-10 max-[600px]:w-[130px]";
  if (kind === 0) {
    /* 80%: ten people, eight of them unaware */
    return (
      <svg viewBox="0 0 180 64" className={cls} aria-hidden data-ig="dots">
        {Array.from({ length: 10 }, (_, i) => (
          <circle key={i} data-ig-dot cx={12 + i * 17.3} cy={32} r={6} fill={i < 8 ? IG_GREEN : IG_LIGHT} />
        ))}
      </svg>
    );
  }
  if (kind === 1) {
    /* 33 sec: a heartbeat trace that draws and clears */
    return (
      <svg viewBox="0 0 180 64" className={cls} aria-hidden data-ig="ecg">
        <path d="M2 34 H40 L52 34 L60 14 L70 52 L80 34 H108 L116 26 L122 40 L128 34 H178" fill="none" stroke={IG_LIGHT} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path data-ig-ecg d="M2 34 H40 L52 34 L60 14 L70 52 L80 34 H108 L116 26 L122 40 L128 34 H178" fill="none" stroke={IG_GREEN} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <circle data-ig-pulse cx={60} cy={14} r={5} fill={IG_GREEN} opacity={0.35} />
      </svg>
    );
  }
  if (kind === 2) {
    /* up to 60%: ten bars, six of them lit */
    return (
      <svg viewBox="0 0 180 64" className={cls} aria-hidden data-ig="bars">
        {IG_BAR_H.map((h, i) => (
          <rect key={i} data-ig-bar x={6 + i * 17.3} y={54 - h} width={8} height={h} rx={4} fill={i < 6 ? IG_GREEN : IG_LIGHT} style={{ transformOrigin: `${10 + i * 17.3}px 54px` }} />
        ))}
      </svg>
    );
  }
  /* years: a change is flagged (solid dot) and the years run on from it; the hollow marker where
     symptoms would appear only shows up at the far end. Drawn complete here; GSAP replays it */
  return (
    <svg viewBox="0 0 180 64" className={cls} aria-hidden data-ig="years">
      <g data-ig-ygroup>
        <line data-ig-yline x1={14} y1={32} x2={166} y2={32} pathLength={100} strokeDasharray="100 100" stroke={IG_GREEN} strokeWidth="2" strokeLinecap="round" />
        {[46, 78, 110, 142].map((x) => (
          <line key={x} data-ig-ytick x1={x} y1={25} x2={x} y2={39} stroke={IG_GREEN} strokeWidth="2" strokeLinecap="round" />
        ))}
        <circle data-ig-ylate cx={166} cy={32} r={5} fill="none" stroke="#9AA79E" strokeWidth="1.5" />
      </g>
      <circle cx={14} cy={32} r={5.5} fill={IG_GREEN} />
    </svg>
  );
}

export function WhyItMatters() {
  const { country } = useRegion();
  const creds = country === "India" ? CREDENTIALS_IN : CREDENTIALS;
  const rootRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let ctx: ReturnType<typeof gsap.context> | undefined;
    let cancelled = false;
    (async () => {
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      ctx = gsap.context(() => {
        const slot = root.querySelector<HTMLElement>("[data-why-slot]");
        if (!slot) return;
        const stats = Array.from(slot.querySelectorAll<HTMLElement>("[data-why-stat]"));
        const dots = Array.from(root.querySelectorAll<HTMLElement>("[data-why-dot]"));
        const setDot = (active: number) =>
          dots.forEach((d, j) => {
            d.classList.toggle("bg-ink", j === active);
            d.classList.toggle("w-6", j === active);
            d.classList.toggle("bg-ink/20", j !== active);
            d.classList.toggle("w-1.5", j !== active);
          });
        /* one stat at a time: rise and fade in while its digits count up, hold, fade out, next.
           Loops for as long as the slot is in view */
        const tl = gsap.timeline({ repeat: -1, scrollTrigger: { trigger: slot, start: "top 85%", toggleActions: "play pause resume pause" } });
        stats.forEach((el, i) => {
          const num = el.querySelector<HTMLElement>("[data-stat-num]");
          const target = num ? Number(num.dataset.statNum) : 0;
          const counter = { v: 0 };
          tl.call(() => setDot(i)).fromTo(el, { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: 0.7, ease: "power3.out" });
          if (num) {
            tl.fromTo(counter, { v: 0 }, { v: target, duration: 1.1, ease: "power2.out", onUpdate: () => { num.textContent = String(Math.round(counter.v)); } }, "<");
          }
          tl.to(el, { autoAlpha: 0, y: -18, duration: 0.5, ease: "power2.in" }, "+=2.6");
        });
        /* the infographics loop on their own clock */
        const dotEls = Array.from(root.querySelectorAll<SVGCircleElement>("[data-ig-dot]")).slice(0, 8);
        if (dotEls.length) {
          gsap.timeline({ repeat: -1, repeatDelay: 0.25 })
            .fromTo(dotEls, { attr: { fill: IG_LIGHT } }, { attr: { fill: IG_GREEN }, duration: 0.3, stagger: 0.14, ease: "power2.out" })
            .to(dotEls, { attr: { fill: IG_LIGHT }, duration: 0.4, ease: "power2.inOut" }, "+=2.4");
        }
        const ecg = root.querySelector<SVGPathElement>("[data-ig-ecg]");
        if (ecg) {
          const len = ecg.getTotalLength();
          gsap.set(ecg, { strokeDasharray: len });
          gsap.timeline({ repeat: -1, repeatDelay: 0.3 })
            .fromTo(ecg, { strokeDashoffset: len }, { strokeDashoffset: 0, duration: 1.6, ease: "power1.inOut" })
            .to(ecg, { strokeDashoffset: -len, duration: 1.1, ease: "power1.in" }, "+=0.5");
          gsap.fromTo("[data-ig-pulse]", { scale: 0.6, opacity: 0.5 }, { scale: 1.9, opacity: 0, duration: 1.1, ease: "power1.out", repeat: -1, repeatDelay: 0.4, transformOrigin: "50% 50%" });
        }
        const barEls = Array.from(root.querySelectorAll<SVGRectElement>("[data-ig-bar]")).slice(0, 6);
        if (barEls.length) {
          gsap.timeline({ repeat: -1, repeatDelay: 0.5 })
            .fromTo(barEls, { attr: { fill: IG_LIGHT }, scaleY: 0.55 }, { attr: { fill: IG_GREEN }, scaleY: 1, duration: 0.4, stagger: 0.12, ease: "power2.out" })
            .to(barEls, { attr: { fill: IG_LIGHT }, scaleY: 0.55, duration: 0.45, ease: "power2.inOut" }, "+=1.6");
        }
        const yline = root.querySelector<SVGLineElement>("[data-ig-yline]");
        if (yline) {
          const ticks = root.querySelectorAll<SVGLineElement>("[data-ig-ytick]");
          const late = root.querySelector<SVGCircleElement>("[data-ig-ylate]");
          const group = root.querySelector<SVGGElement>("[data-ig-ygroup]");
          /* the line grows for 2.6s; each tick pops as the line reaches it; the symptoms marker last */
          gsap.timeline({ repeat: -1, repeatDelay: 0.3 })
            .set(ticks, { scaleY: 0, opacity: 0, transformOrigin: "50% 50%" }, 0)
            .set(late, { scale: 0, opacity: 0, transformOrigin: "50% 50%" }, 0)
            .set(group, { opacity: 1 }, 0)
            .fromTo(yline, { strokeDashoffset: 100 }, { strokeDashoffset: 0, duration: 2.6, ease: "none" }, 0)
            .to(ticks, { scaleY: 1, opacity: 1, duration: 0.3, stagger: 0.55, ease: "back.out(2)" }, 0.55)
            .to(late, { scale: 1, opacity: 1, duration: 0.35, ease: "back.out(2)" }, 2.6)
            .to(group, { opacity: 0, duration: 0.45, ease: "power1.in" }, 3.9);
        }
        /* credentials marquee: one third of the tripled track per loop, so it never jumps; hover pauses it */
        const track = root.querySelector<HTMLElement>("[data-cred-track]");
        if (track) {
          const glide = gsap.to(track, { xPercent: -33.3334, duration: 38, ease: "none", repeat: -1 });
          track.addEventListener("mouseenter", () => glide.pause());
          track.addEventListener("mouseleave", () => glide.play());
        }
      }, root);
    })();
    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, []);
  return (
    <Section line className="!py-[clamp(88px,8.5vw,128px)]">
      <Wrap>
        <div ref={rootRef}>
        <div className="grid grid-cols-[minmax(0,5fr)_minmax(0,7fr)] items-center gap-x-[clamp(48px,6vw,112px)] gap-y-10 max-[1000px]:grid-cols-1">
          <div>
            <Reveal variant="fade">
              <Label>Why It Matters & Credentials</Label>
            </Reveal>
            <Reveal delay={120}>
              <p className="mt-6 max-w-[440px] font-16 leading-[1.7] text-muted">
                Real health statistics that make visitors think that could be me. Creates caution, not fear. Animated on
                scroll. Large numbers. Each stat paired with a one-line context connecting the data point to a test Mr.
                Yoda offers. Company credentials follow below.
              </p>
            </Reveal>
          </div>
          {/* the numbers that make it personal: caution, not fear. All four share one slot and take turns */}
          <div>
            <div data-why-slot className="grid">
              {WHY_STATS.map((s, i) => (
                <div key={s.label} data-why-stat className={`col-start-1 row-start-1 ${i ? "invisible opacity-0" : ""}`}>
                  <div className="flex flex-wrap items-center gap-x-10 gap-y-4 max-[600px]:gap-x-6">
                    <p className="whitespace-nowrap font-80 font-semibold leading-none tracking-[-.045em] text-ink tabular-nums max-[600px]:font-56"><StatNumber value={s.stat} /></p>
                    <WhyGraphic kind={i} />
                  </div>
                  <p className="mt-5 max-w-[520px] font-17 leading-[1.6] text-muted">{s.label}</p>
                </div>
              ))}
            </div>
            <div className="mt-8 flex items-center gap-2" aria-hidden>
              {WHY_STATS.map((s, i) => (
                <span key={s.label} data-why-dot className={`h-1.5 rounded-full transition-[width,background-color] duration-300 ${i === 0 ? "w-6 bg-ink" : "w-1.5 bg-ink/20"}`} />
              ))}
            </div>
          </div>
        </div>

        {/* the lab behind it: statement on the left, the credentials as a quiet grid on the right */}
        <div className="mt-16 grid grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-x-[clamp(48px,6vw,112px)] gap-y-12 max-[1000px]:grid-cols-1 max-[900px]:mt-12">
          <div className="max-w-[520px]">
            <Reveal as="h2" variant="words" className="font-48 font-semibold leading-[1.02] tracking-[-.035em] text-ink max-[600px]:font-32">
              Built on the same lab your doctor uses.
            </Reveal>
            <Reveal delay={120}>
              <p className="mt-6 font-16 leading-[1.7] text-muted">
                Mr Yoda is powered by TestGo Diagnostics, a {country === "India" ? "NABL" : "CLIA"}-accredited
                laboratory trusted by 500+ healthcare organizations. Your tests are processed by the same lab
                infrastructure physicians use. Same standards. Same accuracy. Now directly in your hands.
              </p>
            </Reveal>
          </div>
          {/* the credentials glide right to left in a seamless loop; both ends fade into the page */}
          <Reveal
            variant="fade"
            className="relative overflow-hidden py-1 [-webkit-mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)] [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]"
          >
            <div data-cred-track className="flex w-max gap-x-8 will-change-transform">
              {[...creds, ...creds, ...creds].map((c, i) => (
                <div key={i} aria-hidden={i >= creds.length} className="w-[300px] shrink-0 border-t border-hair-strong pt-6 max-[600px]:w-[250px]">
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-brand/12 text-[#15692F]">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden>
                      {c.icon}
                    </svg>
                  </span>
                  <p className="mt-4 font-16 font-semibold tracking-[-.01em] text-ink">{c.title}</p>
                  <p className="mt-1.5 font-14 leading-[1.6] text-muted">{c.copy}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
        </div>
      </Wrap>
    </Section>
  );
}

/* ---------- Popular tests (premium, image-free cards) ---------- */
const POPULAR_SLUGS: readonly string[] = [
  "complete-blood-count",
  "metabolic-panel",
  "iron-ferritin",
  "thyroid-panel",
  "vitamin-d-b12",
  "complete-wellness",
];
const POPULAR_TESTS = POPULAR_SLUGS.map((s) => CATALOG.find((t) => t.slug === s)!);
export function PopularTests() {
  const { add } = useCart();
  const { country } = useRegion();
  return (
    <Section id="tests">
      <Wrap>
        <SectionHead
          eyebrow="Member favorites"
          title="Popular tests"
          action={
            <a
              href="/shop-tests"
              className="inline-flex shrink-0 items-center gap-2 rounded-full border border-hair-strong bg-white px-5 py-2.5 font-14 font-semibold text-ink transition-colors hover:border-brand/55 hover:bg-[#ecf7ee] max-[600px]:px-4"
            >
              View all <ArrowRight className="h-4 w-4" />
            </a>
          }
        >
          The tests members reach for most, each physician-authorized, no appointment or referral needed.
        </SectionHead>
        <div className="grid grid-cols-3 gap-6 max-[900px]:grid-cols-2 max-[600px]:grid-cols-1">
          {POPULAR_TESTS.map((t, i) => {
            const { price, was } = getPrice(t, country);
            return (
            <Reveal key={t.name} delay={(i % 3) * 65} className="h-full">
              {/* stretched-link card: the whole surface navigates to the test page,
                  while the Add button (z-[1]) stays independently clickable. */}
              <article className="group relative flex h-full flex-col rounded-[22px] border border-hair-strong bg-white p-8 transition-[border-color,transform,box-shadow] duration-200 ease-[cubic-bezier(.22,.7,.3,1)] hover:-translate-y-[3px] hover:border-[#d6d9d1] hover:shadow-[0_24px_50px_-28px_rgba(10,23,18,.45)] max-[600px]:p-7">
                {t.featured && (
                  <span className="mb-4 inline-block w-max rounded-full bg-brand/10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[.06em] text-accentink">
                    Most ordered
                  </span>
                )}
                <h3 className="font-20 font-semibold tracking-[-.02em] transition-colors group-hover:text-accentink">
                  <a href={t.href} className="after:absolute after:inset-0 after:content-['']">
                    {t.name}
                  </a>
                </h3>
                <p className="mt-3 line-clamp-2 flex-1 font-15 leading-[1.55] text-muted">{t.desc}</p>
                <div className="mt-7 border-t border-hair pt-6">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-baseline gap-2.5">
                      <span className="font-32 font-semibold tracking-[-.03em] text-ink tabular-nums">{price}</span>
                      <span className="font-16 text-muted-2 line-through tabular-nums">{was}</span>
                    </div>
                    <span className="rounded-full bg-brand/10 px-2.5 py-1 text-[12px] font-semibold text-accentink">Save 20%</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => add(`shop:${t.slug}`)}
                    aria-label={`Add ${t.name} to cart`}
                    className="relative z-[1] mt-5 w-full rounded-full bg-brand px-6 py-3.5 font-15 font-semibold text-white transition-colors hover:bg-[#2a9d40] active:translate-y-px"
                  >
                    Add to cart
                  </button>
                </div>
              </article>
            </Reveal>
            );
          })}
        </div>
      </Wrap>
    </Section>
  );
}

/* ---------- Shop by category ---------- */
interface Category {
  name: string;
  count: string;
  bg: string;
  ink: string;
  tone: string;
  svg: React.ReactNode;
}
// Solid pastel tiles with a large tonal illustration bleeding off the bottom-right corner.
const CATEGORIES: readonly Category[] = [
  { name: "Foundational health", count: "12 tests", bg: "#D7E8DC", ink: "#123527", tone: "#3E8F63", svg: (<path d="M12 2.5s6.5 7 6.5 11.5a6.5 6.5 0 1 1-13 0C5.5 9.5 12 2.5 12 2.5Z" />) },
  { name: "Hormones & thyroid", count: "9 tests", bg: "#E4DEF4", ink: "#2E2748", tone: "#7C6BB0", svg: (<path d="M12 2.5 20 7v10l-8 4.5L4 17V7z" />) },
  { name: "Heart & metabolic", count: "8 tests", bg: "#D5E6F2", ink: "#12324A", tone: "#5A93C0", svg: (<path d="M12 21S3 14.5 3 8.8A4.8 4.8 0 0 1 12 6a4.8 4.8 0 0 1 9 2.8C21 14.5 12 21 12 21Z" />) },
  { name: "Nutrients & vitamins", count: "11 tests", bg: "#EFE6D2", ink: "#3A3020", tone: "#B89A5B", svg: (<path d="M20 3C9 4 3 10 3 19c0 .6.4 1 1 1 9 0 15-6 16-17 0-.6-.4-1-1-1Z" />) },
  { name: "Energy & fatigue", count: "7 tests", bg: "#F3E1D2", ink: "#432E1E", tone: "#CE8F5F", svg: (<path d="M13 2 4 14h6l-1 8 9-12h-6l1-8Z" />) },
  { name: "Immunity & inflammation", count: "6 tests", bg: "#DBE7E4", ink: "#173430", tone: "#5C9187", svg: (<path d="M12 2 4 5v6c0 5 3.4 8.6 8 10 4.6-1.4 8-5 8-10V5z" />) },
];
export function Categories() {
  return (
    <Section>
      <Wrap>
        <SectionHead
          eyebrow="Browse the catalog"
          title="Shop health tests by category"
          action={
            <a
              href="/shop-tests"
              className="inline-flex shrink-0 items-center gap-2 rounded-full border border-hair-strong bg-white px-5 py-2.5 font-14 font-semibold text-ink transition-colors hover:border-brand/55 hover:bg-[#ecf7ee] max-[600px]:px-4"
            >
              View all <ArrowRight className="h-4 w-4" />
            </a>
          }
        >
          Pick the area you care about and see every physician-authorized panel for it.
        </SectionHead>
        <div className="grid grid-cols-3 gap-5 max-[900px]:grid-cols-2 max-[600px]:grid-cols-2">
          {CATEGORIES.map((c, i) => (
            <Reveal key={c.name} delay={(i % 3) * 60} className="h-full">
              <a
                href="/shop-tests"
                className="group relative flex h-full min-h-[196px] flex-col overflow-hidden rounded-[30px] p-6 transition-transform duration-200 ease-[cubic-bezier(.22,.7,.3,1)] hover:-translate-y-[3px] max-[600px]:min-h-[150px] max-[600px]:rounded-[24px] max-[600px]:p-5"
                style={{ backgroundColor: c.bg }}
              >
                <h3 className="relative z-[1] font-22 font-semibold leading-[1.1] tracking-[-.02em] max-[600px]:font-18" style={{ color: c.ink }}>
                  {c.name}
                </h3>
                <span
                  aria-hidden
                  className="absolute right-5 top-5 z-[2] grid h-9 w-9 scale-90 place-items-center rounded-full text-white opacity-0 transition-all duration-200 ease-[cubic-bezier(.22,.7,.3,1)] group-hover:scale-100 group-hover:opacity-100 max-[600px]:right-4 max-[600px]:top-4"
                  style={{ backgroundColor: c.ink }}
                >
                  <ArrowRight className="h-[17px] w-[17px] -rotate-45" />
                </span>
                <span
                  aria-hidden
                  className="pointer-events-none absolute -bottom-6 -right-5 transition-transform duration-300 ease-[cubic-bezier(.22,.7,.3,1)] group-hover:scale-[1.06]"
                  style={{ color: c.tone }}
                >
                  <svg viewBox="0 0 24 24" className="h-40 w-40 max-[600px]:h-28 max-[600px]:w-28">
                    <defs>
                      <linearGradient id={`cat-grad-${i}`} x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0" stopColor="currentColor" stopOpacity="0.75" />
                        <stop offset="1" stopColor="currentColor" stopOpacity="0.05" />
                      </linearGradient>
                    </defs>
                    <g fill={`url(#cat-grad-${i})`}>{c.svg}</g>
                  </svg>
                </span>
                <span
                  className="relative z-[1] mt-auto inline-flex w-max items-center rounded-full bg-white/55 px-3 py-1 font-12 font-semibold backdrop-blur-sm"
                  style={{ color: c.ink }}
                >
                  {c.count}
                </span>
              </a>
            </Reveal>
          ))}
        </div>
      </Wrap>
    </Section>
  );
}

/* ---------- DNA Decoder banner (container split card: image left, copy right) ---------- */
export function DnaBanner() {
  return (
    <section className="pb-[110px] max-[900px]:pb-[84px] max-[600px]:pb-16">
      <Wrap>
        <div className="grid grid-cols-2 items-stretch overflow-hidden rounded-[32px] bg-emerald max-[900px]:grid-cols-1 max-[600px]:rounded-[24px]">
          {/* photo — left, clean and full-bleed */}
          <div className="relative min-h-[560px] max-[900px]:min-h-[360px] max-[600px]:min-h-[300px]">
            <img
              src="/dnadecoder1.jpg"
              alt="A happy Mr Yoda Health member, reassured by their DNA Decoder results"
              className="absolute inset-0 h-full w-full object-cover object-center"
            />
          </div>
          {/* copy — right, on the solid green */}
          <div className="flex flex-col justify-between px-16 py-24 max-[1200px]:px-12 max-[900px]:py-16 max-[600px]:px-6 max-[600px]:py-12">
            <div>
              <span className="block font-12 font-semibold uppercase tracking-[.14em] text-white/60">DNA Decoder</span>
              <h2 className="mt-5 font-48 font-semibold leading-[1.08] tracking-[-.03em] text-white max-[600px]:font-36">
                Your family history hints at your risks. <span className="text-brand-bright">Your DNA states them.</span>
              </h2>
              <p className="mt-6 max-w-[440px] font-18 leading-[1.55] tracking-[-.012em] text-white/75">
                One sample screens for inherited risk across 40+ cancers, so you and your physician can act years ahead.
              </p>
            </div>
            <div className="mt-16 max-[900px]:mt-10">
              <a
                href="/dna-decoder"
                className="group inline-flex items-center gap-2.5 rounded-full border border-white/35 px-7 py-4 font-16 font-semibold text-white transition-colors hover:bg-white/10"
              >
                Know your risks
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </Wrap>
    </section>
  );
}

/* ---------- Explore our testing: the four core Mr Yoda pathways ---------- */
/* the DNA Decoder and MedMatch tags read from the live catalogs so they can never drift from
   what is sold: DNA Decoder lists its report areas (each product's kicker, minus the all-in-one
   panel), MedMatch the first five panels of its menu */
const DNA_PATHWAY_TAGS = [...new Set(DNA_CATALOG_PRODUCTS.map((p) => p.kicker))].filter((k) => k !== "The complete panel");
const MEDMATCH_PATHWAY_TAGS = PGX_CATALOG_TESTS.slice(0, 5).map((t) => t.name);
const EXPLORE_TESTING: readonly {
  title: string;
  copy: string;
  href: string;
  image: string;
  imagePosition?: string;
  tags?: readonly string[];
}[] = [
  {
    title: "Diagnostics",
    copy: "Blood and lab panels for every part of your health. From a single marker to a full-body panel. Results you can actually read.",
    href: "/shop-tests",
    image: "/pathway-diagnostics-us.jpg",
    tags: ["Everyday Health", "Heart", "Diabetes", "Energy & Immunity", "Hormones", "Inflammation", "Sexual Health", "Allergies", "Toxicology"],
  },
  {
    title: "DNA Decoder",
    copy: "Family history hints at your risk. DNA Decoder reads the genes behind it from a single sample.",
    href: "/dna-decoder",
    image: "/dnadecoder1.jpg",
    imagePosition: "object-[38%_center]",
    tags: DNA_PATHWAY_TAGS,
  },
  {
    title: "MedMatch",
    copy: "Why does a medicine work for a friend and not for you? Often it comes down to genetics.",
    href: "/medmatch",
    image: "/pgx.webp",
    tags: MEDMATCH_PATHWAY_TAGS,
  },
  {
    title: "Yodaara",
    copy: "When your child's development raises questions, you shouldn't have to figure out where to start alone. Yodaara brings assessment, diagnostics, and care planning into one program, guided by specialists who walk with you.",
    href: "/yodaara",
    image: "/kid.jpg",
    imagePosition: "object-[72%_25%]",
  },
];

const PATHWAY_EASE = "ease-[cubic-bezier(.22,1,.36,1)]";
const CYCLE_MS = 4800;
/* Explore and How it works sit under the USA membership page on "/", so they borrow its Poppins
   light hierarchy (usa/MembershipPage.tsx): 13px tracked eyebrows, a clamp(36-56px) light
   headline, 16px light body, and pills and buttons in its PILL voice */
const POPPINS = "[font-family:var(--font-poppins),sans-serif]";
/* the site type system (globals.css, 2026-09-17): eyebrow, H2 and body roles; PILL_TEXT is the small label on chips and links */
const EYEBROW = "block t-eyebrow";
const HEADLINE = "t-h2";
const BODY = "t-body";
const PILL_TEXT = "text-[14px] font-medium";
/* the white copy sits over the lower two thirds of each pathway photo, so the copy block carries its
   own grade (a soft ramp above the text, near-solid behind it, in the panel's deep green) and the copy
   wears the hero's soft text shadow; together they keep the light type legible over the bright
   patches (sky, sunlit skin, the cream wall) where the panel's bottom gradient alone is too thin */
const OVERLAY_GRADE = "bg-[linear-gradient(180deg,rgba(6,28,21,0)_0px,rgba(6,28,21,.42)_48px,rgba(6,28,21,.64)_96px,rgba(6,28,21,.66)_100%)]";
const OVERLAY_GRADE_SM = "bg-[linear-gradient(180deg,rgba(6,28,21,0)_0px,rgba(6,28,21,.42)_40px,rgba(6,28,21,.64)_80px,rgba(6,28,21,.66)_100%)]";
const OVERLAY_TEXT = "[text-shadow:0_1px_2px_rgba(6,28,21,.45),0_2px_26px_rgba(6,28,21,.5)]";

export function ExploreTesting() {
  const { country } = useRegion();
  const pathways = EXPLORE_TESTING.map((item, i) => country === "USA" && i === 0 ? { ...item, title: "Biomarker membership", copy: "The full panel across 17 categories at two visits a year, with results together in MyHealth.", href: "/membership#plans", tags: ["150+ biomarkers", "Twice a year", "MyHealth results"] } : item);
  const reduced = useReducedMotion();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [active, setActive] = useState(0);
  const [hovering, setHovering] = useState(false);
  const [engaged, setEngaged] = useState(false); // true once the visitor picks a panel — stop auto-cycling
  const [inView, setInView] = useState(false);

  // Only auto-advance while the stage is on screen.
  useEffect(() => {
    const el = stageRef.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => setInView(e.isIntersecting)),
      { threshold: 0.35 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (reduced || engaged || hovering || !inView) return;
    const t = setInterval(() => setActive((a) => (a + 1) % EXPLORE_TESTING.length), CYCLE_MS);
    return () => clearInterval(t);
  }, [reduced, engaged, hovering, inView]);

  const pick = (i: number) => {
    setActive(i);
    setEngaged(true);
  };

  return (
    <Section
      id="explore-testing"
      className={`${POPPINS} relative scroll-mt-[96px] overflow-hidden bg-[#f2f4ef] py-[var(--section-y)]`}
    >
      <Wrap className="relative">
        <Reveal className="mb-[var(--head-gap)] flex items-end justify-between gap-12 border-b border-[#123527]/15 pb-10">
          <div className="max-w-[760px]">
            <span className={EYEBROW}>Our care pathways</span>
            <Reveal as="h2" variant="words" className={`mt-4 ${HEADLINE}`}>Explore our testing.</Reveal>
          </div>
          {/* Live progress rail — mirrors the active panel, clickable */}
          <div className="mb-2 flex w-full max-w-[340px] gap-2 max-[800px]:hidden">
            {pathways.map((item, i) => (
              <button
                key={item.title}
                type="button"
                aria-label={`Show ${item.title}`}
                aria-current={i === active}
                onClick={() => pick(i)}
                className="group/seg flex-1 cursor-pointer py-2"
              >
                <span className="block h-1 overflow-hidden rounded-full bg-[#123527]/15">
                  <span
                    className={`block h-full w-full origin-left rounded-full bg-brand transition-transform duration-700 ${PATHWAY_EASE} motion-reduce:transition-none ${
                      i === active ? "scale-x-100" : "scale-x-0 group-hover/seg:scale-x-[.35]"
                    }`}
                  />
                </span>
              </button>
            ))}
          </div>
        </Reveal>

        {/* ---- Desktop: expanding panels ---- */}
        <Reveal variant="scale">
          <div
            ref={stageRef}
            onMouseEnter={() => setHovering(true)}
            onMouseLeave={() => setHovering(false)}
            className="flex h-[clamp(520px,66vh,640px)] gap-3 max-[800px]:hidden"
          >
            {pathways.map((item, i) => {
              const on = i === active;
              return (
                <a
                  key={item.title}
                  href={item.href}
                  aria-label={on ? undefined : `${item.title}, expand`}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => pick(i)}
                  onClick={(e) => {
                    // Touch / pointer without prior hover: first tap expands, second navigates.
                    if (!on) {
                      e.preventDefault();
                      pick(i);
                    }
                  }}
                  style={{ flexGrow: on ? 7.5 : 1 }}
                  className={`group relative min-w-[96px] basis-0 overflow-hidden rounded-[28px] bg-[#0b241b] outline-none transition-[flex-grow] duration-[950ms] ${PATHWAY_EASE} focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/90 motion-reduce:transition-none`}
                >
                  {/* Photo */}
                  <img
                    src={item.image}
                    alt=""
                    className={`absolute inset-0 h-full w-full transform-gpu object-cover transition-transform duration-[1150ms] ${PATHWAY_EASE} motion-reduce:transition-none ${
                      on ? "scale-100" : "scale-[1.14]"
                    } ${item.imagePosition ?? "object-center"}`}
                  />
                  {/* Scrims: collapsed panels sit behind a heavier veil; the open one keeps a bottom gradient for copy */}
                  <div
                    aria-hidden
                    className={`absolute inset-0 transition-opacity duration-[900ms] ${PATHWAY_EASE} motion-reduce:transition-none ${
                      on ? "opacity-0" : "opacity-100"
                    } bg-[#0b241b]/52`}
                  />
                  <div
                    aria-hidden
                    className={`absolute inset-0 bg-[linear-gradient(180deg,rgba(6,28,21,0)_34%,rgba(6,28,21,.58)_74%,rgba(6,28,21,.80)_100%)] transition-opacity duration-[900ms] ${PATHWAY_EASE} motion-reduce:transition-none ${
                      on ? "opacity-100" : "opacity-40"
                    }`}
                  />

                  {/* Collapsed sliver: number up top, title reading upwards */}
                  <div
                    aria-hidden={on}
                    className={`absolute inset-0 flex flex-col items-center justify-between py-7 transition-opacity duration-500 ${PATHWAY_EASE} motion-reduce:transition-none ${
                      on ? "pointer-events-none opacity-0" : "opacity-100 delay-300"
                    }`}
                  >
                    <span className="t-eyebrow text-white/90">{String(i + 1).padStart(2, "0")}</span>
                    <span className="rotate-180 whitespace-nowrap t-title-sm text-white [writing-mode:vertical-rl]">
                      {item.title}
                    </span>
                  </div>

                  {/* Open panel content */}
                  <div
                    aria-hidden={!on}
                    className={`absolute inset-x-0 bottom-0 flex flex-col p-9 pt-28 max-[1300px]:pt-20 max-[1000px]:p-7 max-[1000px]:pt-20 ${OVERLAY_GRADE} transition-[opacity,transform] duration-[650ms] ${PATHWAY_EASE} motion-reduce:transition-none ${
                      on ? "translate-y-0 opacity-100 delay-[240ms]" : "pointer-events-none translate-y-4 opacity-0"
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <span className={`t-eyebrow text-white/90 ${OVERLAY_TEXT}`}>
                        {String(i + 1).padStart(2, "0")} / {String(EXPLORE_TESTING.length).padStart(2, "0")}
                      </span>
                    </div>
                    <h3 className={`mt-3 t-h3 text-white ${OVERLAY_TEXT}`}>{item.title}</h3>
                    <p className={`mt-3 max-w-[560px] ${BODY} text-white/90 max-[1000px]:text-[15px] ${OVERLAY_TEXT}`}>{item.copy}</p>
                    {item.tags && (
                      <div className="mt-4 flex max-w-[560px] flex-wrap gap-2">
                        {item.tags.map((tag) => (
                          <span key={tag} className={`rounded-full border border-white/20 bg-white/10 px-3 py-1.5 ${PILL_TEXT} text-white`}>{tag}</span>
                        ))}
                      </div>
                    )}
                    <span className={`mt-7 flex items-center gap-4 ${PILL_TEXT} text-white`}>
                      <span className={OVERLAY_TEXT}>Explore {item.title}</span>
                      <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-[#102d24] transition-[transform,background-color,color] duration-300 ${PATHWAY_EASE} group-hover:translate-x-1 group-hover:bg-brand group-hover:text-white`}>
                        <ArrowRight className="h-4 w-4" />
                      </span>
                    </span>
                  </div>
                </a>
              );
            })}
          </div>
        </Reveal>

        {/* ---- Mobile: full-bleed stacked cards ---- */}
        <div className="hidden flex-col gap-4 max-[800px]:flex">
          {pathways.map((item, i) => (
            <Reveal key={item.title} delay={i * 70}>
              <a
                href={item.href}
                className="group relative flex min-h-[420px] flex-col justify-end overflow-hidden rounded-[24px] bg-[#0b241b] max-[480px]:min-h-[380px]"
              >
                <img
                  src={item.image}
                  alt=""
                  className={`absolute inset-0 h-full w-full transform-gpu object-cover transition-transform duration-[900ms] ${PATHWAY_EASE} group-hover:scale-[1.04] ${item.imagePosition ?? "object-center"}`}
                />
                <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgba(6,28,21,.02)_30%,rgba(6,28,21,.6)_72%,rgba(6,28,21,.82)_100%)]" />
                <div className={`relative p-6 pt-20 ${OVERLAY_GRADE_SM}`}>
                  <div className="flex items-center gap-3">
                    <span className={`t-eyebrow text-white/90 ${OVERLAY_TEXT}`}>{String(i + 1).padStart(2, "0")}</span>
                  </div>
                  <h3 className={`mt-3 t-h3 text-white ${OVERLAY_TEXT}`}>{item.title}</h3>
                  <p className={`mt-2.5 t-secondary text-white/90 ${OVERLAY_TEXT}`}>{item.copy}</p>
                  {item.tags && (
                    <div className="mt-3.5 flex flex-wrap gap-2">
                      {item.tags.map((tag) => (
                        <span key={tag} className={`rounded-full border border-white/20 bg-white/10 px-3 py-1.5 ${PILL_TEXT} text-white`}>{tag}</span>
                      ))}
                    </div>
                  )}
                  <span className={`mt-5 flex items-center justify-between ${PILL_TEXT} text-white`}>
                    <span className={OVERLAY_TEXT}>Explore {item.title}</span>
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white text-[#102d24]">
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </span>
                </div>
              </a>
            </Reveal>
          ))}
        </div>
      </Wrap>
    </Section>
  );
}

/* ---------- MedMatch banner (container split card: copy left, capsule art right) ---------- */
interface Match {
  name: string;
  verdict: string;
  dot: string;
  level: number; // match strength, drives the meter bar
}
const MATCHES: readonly Match[] = [
  { name: "Atorvastatin", verdict: "Good match", dot: "bg-optimal", level: 92 },
  { name: "Ibuprofen", verdict: "Adjust dose", dot: "bg-fine", level: 54 },
  { name: "Sertraline", verdict: "Good match", dot: "bg-optimal", level: 86 },
  { name: "Codeine", verdict: "Avoid", dot: "bg-attention", level: 16 },
];
const Capsule = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden>
    <path d="M12 8.5H6.5a3.5 3.5 0 0 0 0 7H12Z" fill="currentColor" opacity=".72" />
    <path d="M12 8.5h5.5a3.5 3.5 0 0 1 0 7H12Z" fill="currentColor" opacity=".26" />
  </svg>
);
/* Ambient backdrop for the banner: soft glows, concentric ripple arcs anchored to
   two corners, and a few drifting particle dots. Sits behind every grid item
   (they are all positioned). Corner-anchored art keeps its shape at any width. */
const BannerBackdrop = () => (
  <div aria-hidden className="pointer-events-none absolute inset-0">
    <div className="absolute -top-24 left-[38%] h-[420px] w-[420px] rounded-full bg-white/40 blur-[90px]" />
    <div className="absolute -bottom-32 left-[4%] h-[380px] w-[380px] rounded-full bg-[#3E8F63]/12 blur-[100px]" />
    <div className="absolute inset-0 animate-[meddrift_12s_ease-in-out_infinite] motion-reduce:animate-none">
      <span className="absolute left-[44%] top-[18%] h-2 w-2 rounded-full bg-white/60" />
      <span className="absolute left-[70%] top-[64%] h-1.5 w-1.5 rounded-full bg-[#3E8F63]/30" />
      <span className="absolute left-[88%] top-[28%] h-1 w-1 rounded-full bg-[#3E8F63]/35" />
    </div>
    <div className="absolute inset-0 animate-[meddrift_16s_ease-in-out_2.5s_infinite] motion-reduce:animate-none">
      <span className="absolute left-[30%] top-[56%] h-1 w-1 rounded-full bg-white/70" />
      <span className="absolute left-[57%] top-[36%] h-1.5 w-1.5 rounded-full bg-white/50" />
      <span className="absolute left-[8%] top-[72%] h-1.5 w-1.5 rounded-full bg-[#3E8F63]/25" />
    </div>
  </div>
);
export function MedMatchBanner() {
  return (
    <section className="pb-[110px] max-[900px]:pb-[84px] max-[600px]:pb-16">
      <Wrap>
        <div className="relative grid grid-cols-2 items-stretch overflow-hidden rounded-[32px] bg-[#D7E8DC] max-[900px]:grid-cols-1 max-[600px]:rounded-[24px]">
          <BannerBackdrop />
          {/* copy — left, on the solid pastel */}
          <div className="relative flex flex-col justify-between px-16 py-24 max-[1200px]:px-12 max-[900px]:py-16 max-[600px]:px-6 max-[600px]:py-12">
            <div>
              <span className="block font-12 font-semibold uppercase tracking-[.14em] text-[#123527]/65">MedMatch</span>
              <h2 className="mt-5 font-48 font-semibold leading-[1.08] tracking-[-.03em] text-[#123527] max-[600px]:font-36">
                Your doctor prescribes based on your diagnosis. <span className="text-accentink">MedMatch prescribes based on your DNA.</span>
              </h2>
              <p className="mt-6 max-w-[440px] font-18 leading-[1.55] tracking-[-.012em] text-[#123527]/70">
                One test reads how your body processes 260+ medications, so every future prescription starts from your
                biology.
              </p>
            </div>
            <div className="mt-16 max-[900px]:mt-10">
              <a
                href="/medmatch"
                className="group inline-flex items-center gap-2.5 rounded-full bg-brand-bright px-7 py-4 font-16 font-semibold text-emerald transition-[filter] hover:brightness-105"
              >
                Find your right medications
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </div>
          {/* art — right: sample report card over slowly drifting capsules (clipped by the card) */}
          <div className="relative flex min-h-[560px] items-center justify-center px-10 py-14 max-[900px]:min-h-[420px] max-[600px]:min-h-0 max-[600px]:px-5 max-[600px]:py-10">
            <div aria-hidden className="absolute -bottom-16 -right-12 animate-[medfloat_7s_ease-in-out_infinite] motion-reduce:animate-none">
              <Capsule className="h-[340px] w-[340px] -rotate-[28deg] text-[#3E8F63] max-[600px]:h-[210px] max-[600px]:w-[210px]" />
            </div>
            <div aria-hidden className="absolute right-[6%] top-[7%] animate-[medfloat_5.5s_ease-in-out_1.4s_infinite] motion-reduce:animate-none">
              <Capsule className="h-[140px] w-[140px] rotate-[18deg] text-[#3E8F63]/60 max-[600px]:h-[90px] max-[600px]:w-[90px]" />
            </div>
            <div aria-hidden className="absolute bottom-[14%] left-[4%] animate-[medfloat_6.5s_ease-in-out_0.7s_infinite] motion-reduce:animate-none max-[600px]:hidden">
              <Capsule className="h-[90px] w-[90px] -rotate-[52deg] text-[#3E8F63]/40" />
            </div>
            {/* sample report — frosted glass, hovers gently while rows take turns lighting up */}
            <div className="relative z-[1] w-[min(400px,100%)] animate-[medhover_7s_ease-in-out_0.8s_infinite] rounded-[22px] border border-white/60 bg-gradient-to-br from-white/60 via-white/35 to-white/25 p-6 shadow-[0_28px_70px_-30px_rgba(10,23,18,.45)] backdrop-blur-2xl backdrop-saturate-150 motion-reduce:animate-none max-[600px]:p-5">
              <div className="flex items-center justify-between gap-3">
                <span className="font-15 font-semibold text-[#123527]">MedMatch report</span>
                <span className="rounded-full border border-white/50 bg-white/40 px-2.5 py-1 font-12 font-semibold text-[#123527]/70">Sample</span>
              </div>
              {/* summary gauge — good-match rate across the full panel */}
              <div className="mt-4 flex items-center gap-4 rounded-[14px] border border-white/50 bg-white/35 p-3.5">
                <div className="relative h-13 w-13 shrink-0">
                  <svg viewBox="0 0 36 36" className="h-13 w-13 -rotate-90">
                    <circle cx="18" cy="18" r="15.9" fill="none" stroke="rgba(18,53,39,.12)" strokeWidth="3.6" />
                    <circle cx="18" cy="18" r="15.9" fill="none" stroke="var(--st-optimal)" strokeWidth="3.6" strokeDasharray="86 100" strokeLinecap="round" />
                  </svg>
                  <span className="absolute inset-0 grid place-items-center font-12 font-semibold text-[#123527]">86%</span>
                </div>
                <div className="min-w-0">
                  <div className="font-13 font-semibold text-[#123527]">Good match rate</div>
                  <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 font-12 text-[#123527]/65">
                    <span className="inline-flex items-center gap-1.5"><span aria-hidden className="h-1.5 w-1.5 rounded-full bg-optimal" />224 good</span>
                    <span className="inline-flex items-center gap-1.5"><span aria-hidden className="h-1.5 w-1.5 rounded-full bg-fine" />26 adjust</span>
                    <span className="inline-flex items-center gap-1.5"><span aria-hidden className="h-1.5 w-1.5 rounded-full bg-attention" />10 avoid</span>
                  </div>
                </div>
              </div>
              {/* per-medication meters — no dividers, the bars themselves separate the rows */}
              <ul className="mt-2">
                {MATCHES.map((m, i) => (
                  <li
                    key={m.name}
                    className="rounded-[10px] px-3 py-3 animate-[medrow_9.6s_ease-in-out_infinite] motion-reduce:animate-none max-[600px]:px-2"
                    style={{ animationDelay: `${i * 2.4}s` }}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-14 font-medium text-[#123527]">{m.name}</span>
                      <span className="inline-flex items-center gap-1.5 font-12 font-semibold text-[#123527]/60">
                        <span aria-hidden className={`h-1.5 w-1.5 rounded-full ${m.dot}`} />
                        {m.verdict}
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#123527]/10">
                      <span aria-hidden className={`block h-full rounded-full ${m.dot}`} style={{ width: `${m.level}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
              <p className="mt-3 px-3 font-12 leading-[1.5] text-[#123527]/55 max-[600px]:px-2">
                Sample preview · based on 12 genes, including CYP2D6 and CYP2C19
              </p>
            </div>
          </div>
        </div>
      </Wrap>
    </section>
  );
}

/* ---------- Yodaara banner (full-photo card: warm scrim, overlaid copy, journey stepper) ---------- */
const YODAARA_JOURNEY: readonly string[] = ["Assessment", "Diagnostics", "Care Plan", "Monitoring"];
export function YodaaraBanner() {
  return (
    <section id="yodaara" className="pb-[90px] max-[900px]:pb-[70px] max-[600px]:pb-12">
      <Wrap>
        <div className="relative overflow-hidden rounded-[32px] max-[600px]:rounded-[24px]">
          {/* the photo carries the whole card */}
          <img
            src="/kid.jpg"
            alt="A young girl laughing with her hands clasped together"
            className="absolute inset-0 h-full w-full object-cover object-[72%_25%]"
          />
          {/* warm scrims: left wash for the copy, base wash for the stepper */}
          <div aria-hidden className="absolute inset-0 bg-[linear-gradient(90deg,rgba(26,20,8,.84)_0%,rgba(26,20,8,.6)_42%,rgba(26,20,8,.2)_72%,rgba(26,20,8,.05)_100%)]" />
          <div aria-hidden className="absolute inset-x-0 bottom-0 h-56 bg-[linear-gradient(0deg,rgba(26,20,8,.85),transparent)]" />

          <div className="relative px-16 pb-14 pt-20 max-[1200px]:px-12 max-[900px]:pt-14 max-[600px]:px-6 max-[600px]:pb-10 max-[600px]:pt-12">
            <div className="max-w-[580px]">
              <span className="font-12 font-semibold uppercase tracking-[.16em] text-[#EFDFB6]">Yodaara</span>
              <h2 className="mt-5 font-48 font-semibold leading-[1.06] tracking-[-.02em] text-white max-[600px]:font-36">
                A clear path when everything else feels uncertain.
              </h2>
              <p className="mt-4 max-w-[460px] font-18 font-medium leading-[1.5] tracking-[-.012em] text-white/90">
                Root-cause diagnostics for autism and developmental health, from first assessment to ongoing care.
              </p>
              <div className="mt-9">
                <a
                  href="/yodaara"
                  className="group inline-flex items-center gap-2.5 rounded-full bg-white px-7 py-3.5 font-15 font-semibold text-[#1a1408] transition-colors hover:bg-[#ecf7ee]"
                >
                  Learn about Yodaara
                  <ArrowRight className="h-4 w-4" />
                </a>
              </div>
            </div>

            {/* the journey: mono stepper riding a single line, no dividers */}
            <div className="relative mt-24 max-[900px]:mt-16 max-[600px]:mt-12">
              <span aria-hidden className="absolute left-[5px] right-[12%] top-[5px] h-px bg-white/30 max-[600px]:hidden" />
              <span aria-hidden className="absolute bottom-3 left-[5px] top-2 w-px bg-white/30 min-[601px]:hidden" />
              <div className="flex max-[600px]:flex-col max-[600px]:gap-7">
                {YODAARA_JOURNEY.map((step, i) => (
                  <div key={step} className="relative flex-1 max-[600px]:flex max-[600px]:items-center max-[600px]:gap-4">
                    <span
                      aria-hidden
                      className={`block h-[11px] w-[11px] shrink-0 rounded-full ${
                        i === 0 ? "bg-[#EFDFB6] shadow-[0_0_0_4px_rgba(239,223,182,.25)]" : "border border-white/60 bg-[#1a1408]/60"
                      }`}
                    />
                    <div className="mt-5 max-[600px]:mt-0">
                      <p className="font-mono text-[11px] font-medium uppercase tracking-[.18em] text-white/50">0{i + 1}</p>
                      <p className={`mt-1.5 font-mono text-[13px] font-semibold uppercase tracking-[.18em] ${i === 0 ? "text-white" : "text-white/75"}`}>
                        {step}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Wrap>
    </section>
  );
}

/* ---------- How it works (home): three steps, dark editorial band, mono indices ---------- */
/* the step-01 search mockup shows two real catalog entries so its prices always
   match the active region instead of hardcoded dollar figures */
const HOW_SEARCH_RESULTS = ["vitamin-d-b12", "energy-panel"].map((s) => CATALOG.find((t) => t.slug === s)!);
export function HowItWorksHome() {
  const { country } = useRegion();
  /* India (16 Oct, user: "How it works ... as in the live site, with images"): the same pinned photo cards with
     www.mryoda.com's India photos and its India wording for steps 2 and 3 */
  const india = country === "India";
  // Pinned horizontal scroll, as on the test detail pages: the runway is taller than the
  // viewport, the stage sticks, and vertical scroll progress drives the track right to left.
  // Under 900px the pin is off and the cards stack.
  const runwayRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const runway = runwayRef.current;
    const track = trackRef.current;
    if (!runway || !track) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      if (window.innerWidth <= 900) {
        track.style.transform = "";
        return;
      }
      const rect = runway.getBoundingClientRect();
      const runwayLen = rect.height - window.innerHeight;
      const prog = runwayLen > 0 ? Math.min(1, Math.max(0, -rect.top / runwayLen)) : 0;
      // The track ends with the same gutter it starts with: measure the cards' extent from the last
      // card (scrollWidth drops the end padding) and add the gutter, so the last card parks at the
      // right gutter instead of flush against the viewport edge.
      const last = track.lastElementChild;
      const extent = last ? last.getBoundingClientRect().right - track.getBoundingClientRect().left : track.scrollWidth;
      const gutter = parseFloat(getComputedStyle(track).paddingRight) || 0;
      const dist = Math.max(0, extent + gutter - document.documentElement.clientWidth);
      track.style.transform = `translate3d(${(-prog * dist).toFixed(1)}px,0,0)`;
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, []);
  const card = "w-[clamp(560px,48vw,720px)] shrink-0 max-[900px]:w-full";
  const chip = "absolute left-5 top-5 z-[2] grid h-9 w-9 place-items-center rounded-[10px] bg-[#10201a]/30 font-15 font-medium text-white backdrop-blur-md";
  const glass = "absolute inset-x-5 rounded-xl bg-[#101c16]/55 p-4 text-white backdrop-blur-md";
  return (
    <section id="how-it-works" ref={runwayRef} className={`${POPPINS} relative h-[260vh] scroll-mt-[96px] border-t border-hair-strong bg-[#f2f4ef] max-[900px]:h-auto max-[900px]:py-[var(--section-y)]`}>
      <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden max-[900px]:static max-[900px]:h-auto max-[900px]:overflow-visible">
        <Wrap className="w-full">
          <div className="mb-[var(--head-gap)]">
            {/* USA: no kicker over the headline (house rule, no eyebrow labels) */}
            {india && (
              <Reveal variant="fade">
                <span className={EYEBROW}>How it works</span>
              </Reveal>
            )}
            <Reveal as="h2" variant="words" className={`${india ? "mt-4" : ""} ${HEADLINE}`}>{india ? "Answers, not data." : "How membership works."}</Reveal>
          </div>
        </Wrap>
        <div
          ref={trackRef}
          className="flex gap-8 pl-[calc(max(0px,(100vw-var(--page-max))/2)+var(--gutter))] pr-[calc(max(0px,(100vw-var(--page-max))/2)+var(--gutter))] will-change-transform max-[900px]:flex-col max-[900px]:gap-[var(--head-gap)] max-[900px]:px-[var(--gutter)] max-[600px]:gap-10 max-[600px]:px-4">
          {/* 1 — find what fits: the search moment */}
          <Reveal className={card}>
            <div className="relative h-[clamp(300px,42vh,460px)] overflow-hidden rounded-2xl max-[600px]:h-[360px]">
              <span className={chip}>1</span>
              <img src={india ? "/how-step-1-india.webp" : "/how-step-1.jpg"} alt="" className="absolute inset-0 h-full w-full object-cover object-[60%_center]" />
              <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,transparent_50%,rgba(9,20,14,.22))]" />
              <div className={`${glass} bottom-5`}>
                <div className="flex items-center gap-2.5 rounded-[10px] bg-white/12 px-3 py-2">
                  <Search className="h-4 w-4 shrink-0 text-white/80" />
                  <span className="font-14 text-white">{india ? "vitamin d" : "Biomarker Membership"}</span>
                  {india ? <span aria-hidden className="h-4 w-px animate-pulse bg-white/70" /> : <span className="ml-auto font-14 text-white tabular-nums">$299 / year</span>}
                </div>
                <div className="mt-2.5 grid gap-1.5">
                  {india ? HOW_SEARCH_RESULTS.map((t) => (
                    <div key={t.slug} className="flex items-center justify-between font-13">
                      <span className="font-normal text-white">{t.name}</span>
                      <span className="text-white/85 tabular-nums">{getPrice(t, country).price}</span>
                    </div>
                  )) : <><p className="font-13 text-white">150+ biomarkers · 17 categories</p><p className="font-13 text-white">2 visits a year · the full panel each time</p></>}
                </div>
              </div>
            </div>
            <h3 className="mt-6 t-title">{india ? "Find what fits." : "Join and book."}</h3>
            <p className={`mt-3 ${BODY}`}>
              {india ? "Search for a specific test, browse by health area, or let our health assistant guide you there in a few questions." : "One membership covers 150+ biomarkers, tested twice a year. Choose who is being tested, for you or a family member anywhere we collect, and book visit 1."}
            </p>
          </Reveal>
          {/* 2 — stay where you are: the visit card */}
          <Reveal delay={65} className={card}>
            <div className="relative h-[clamp(300px,42vh,460px)] overflow-hidden rounded-2xl max-[600px]:h-[360px]">
              <span className={chip}>2</span>
              <img src={india ? "/how-step-2-india.webp" : "/how-step-2.jpg"} alt="" className="absolute inset-0 h-full w-full object-cover object-[50%_40%]" />
              <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,transparent_50%,rgba(9,20,14,.22))]" />
              <div className={`${glass} bottom-5`}>
                <div className="flex items-start gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white/12">
                    <ClockIcon className="h-[18px] w-[18px]" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2 font-15 font-normal leading-tight">
                      {india ? "Home visit · Tomorrow · 7:00-7:30 am" : "Visit 1 · Saturday · 7-9 am"}
                      <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-white text-[#0D382B]">
                        <Check className="h-3 w-3" />
                      </span>
                    </div>
                    <div className="mt-1 text-[13px] text-white/85">{india ? "Certified phlebotomist, at your door. Morning, evening, weekend. You pick." : "A phlebotomist arrives within your 2-hour window. Results in 24-48 hours."}</div>
                  </div>
                </div>
              </div>
            </div>
            <h3 className="mt-6 t-title">{india ? "Stay where you are." : "Visit 1, results in 24-48 hours."}</h3>
            <p className={`mt-3 ${BODY}`}>
              {india
                ? "A trained phlebotomist comes to your home, free of charge. Morning, evening, or weekend, you choose."
                : "A phlebotomist comes to you in a 2-hour window, or visit one of our Dallas-area labs. Results land in MyHealth 24-48 hours after your sample reaches our lab, grouped by body system."}
            </p>
          </Reveal>
          {/* 3 — results that read like English */}
          <Reveal delay={130} className={card}>
            <div className="relative h-[clamp(300px,42vh,460px)] overflow-hidden rounded-2xl max-[600px]:h-[360px]">
              <span className={chip}>3</span>
              <img src={india ? "/how-step-3-india.webp" : "/how-step-3.jpg"} alt="" className="absolute inset-0 h-full w-full object-cover object-[55%_35%]" />
              <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,transparent_50%,rgba(9,20,14,.22))]" />
              <div className={`${glass} bottom-5`}>
                <div className="flex items-center justify-between gap-3">
                  <span className="font-14 font-normal">Vitamin D</span>
                  {india
                    ? <span className="rounded-full bg-[#FDF1DC] px-2.5 py-1 text-[13px] uppercase tracking-[.04em]" style={{ color: "#7f5710", fontWeight: 600 }}>Low · 18</span>
                    : <span className="rounded-full bg-[#E3F4E6] px-2.5 py-1 text-[13px] tabular-nums" style={{ color: "#14502E", fontWeight: 600 }}>18 → 31 ng/mL</span>}
                </div>
                <div className="relative mt-2.5 h-1.5 rounded-full bg-white/15">
                  <span aria-hidden className={`absolute left-0 top-0 h-full rounded-full bg-fine ${india ? "w-[26%]" : "w-[52%]"}`} />
                  {!india && <span aria-hidden className="absolute left-[24%] top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full border-2 border-white/70 bg-white/30" />}
                  <span aria-hidden className={`absolute top-1/2 h-3 w-3 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_2px_8px_rgba(10,23,18,.35)] ${india ? "left-[24%] bg-[#D7A24A]" : "left-[50%] bg-[#35B34A]"}`} />
                </div>
                <p className="mt-3 text-[13px] leading-[1.55] text-white/85">{india ? <>That&rsquo;s low. Here&rsquo;s what it means for your bones, mood, and immunity.</> : "Back in range since visit 1. Two markers still worth a closer look."}</p>
                {india ? <a href="/find-doctors/" className="mt-3 inline-flex items-center gap-2 text-[13px] font-semibold transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white" style={{ minHeight: 44, padding: "8px 16px", borderRadius: 999, backgroundColor: "#43d168", color: "#0d382b" }}>Share with your doctor <ArrowRight className="h-3 w-3" /></a>
                  : <p className="mt-2.5 inline-flex items-center gap-1.5 text-[13px] font-medium text-brand-bright">Add a retest <ArrowRight className="h-3 w-3" /></p>}
              </div>
            </div>
            <h3 className="mt-6 t-title">{india ? "Read reports that read like plain language." : "Visit 2, see what changed."}</h3>
            <p className={`mt-3 ${BODY}`}>
              {india
                ? "Reports land in the app and on WhatsApp within hours. A reviewing doctor checks every report before it reaches you."
                : "Three to six months later, the full panel again. MyHealth shows what improved and what didn't. If something still needs a closer look, add a retest for it."}
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}


/* ---------- Health Facts (editorial blog row, Superpower-style cover cards) ----------
   Each card is a full-bleed "magazine cover": the photo fills a 16:11 frame with the
   editorial title, brand mark and a frosted-glass info element composited on top.
   The category, article headline and author sit below, as in the reference. */
const SERIF = "[font-family:Georgia,'Times_New_Roman',serif]";
/* the card stays still; the photo zooms slowly inside it and the shadow deepens */
const coverBox =
  "relative aspect-[16/11] overflow-hidden rounded-[22px] ring-1 ring-black/[.06] shadow-[0_2px_8px_rgba(10,23,18,.06)] transition-shadow duration-500 ease-[cubic-bezier(.22,.7,.3,1)] group-hover:shadow-[0_32px_64px_-28px_rgba(10,23,18,.38)] max-[600px]:aspect-[4/3]";
const coverImg =
  "absolute inset-0 h-full w-full object-cover transition-transform duration-[1100ms] ease-[cubic-bezier(.22,.7,.3,1)] group-hover:scale-[1.045]";

/* Cover 1: proactive cancer screening — cool glacier-ice photo, icy wash,
   deep-teal serif headline and a jewel-like frosted findings card */
function CoverScreening() {
  return (
    <div className={`${coverBox} bg-[#bcd4e0]`}>
      <img src="/bg1.jpg" alt="" loading="lazy" className={`${coverImg} object-[60%_center]`} />
      {/* icy directional wash: opaque top-left for the headline, clearing to the right so the ice reads */}
      <div className="absolute inset-0 bg-[linear-gradient(96deg,#eef5f9_0%,rgba(237,245,249,.92)_25%,rgba(237,245,249,.55)_46%,rgba(237,245,249,.14)_68%,transparent_85%)]" />
      <div className="absolute inset-0 [background:radial-gradient(86%_72%_at_16%_20%,rgba(255,255,255,.6)_0%,transparent_58%)]" />
      {/* cool top sheen + soft bottom shade for depth */}
      <div className="absolute inset-0 [background:linear-gradient(180deg,rgba(255,255,255,.14)_0%,transparent_22%,transparent_72%,rgba(23,54,66,.28)_100%)]" />
      <div className="absolute left-7 right-[42%] top-7 max-[600px]:left-6 max-[600px]:right-6 max-[600px]:top-6">
        <p className={`${SERIF} text-[25px] italic leading-[1.16] tracking-[-.01em] text-[#0b363c] max-[1100px]:text-[22px] max-[600px]:text-[20px]`}>
          A proactive approach to cancer screening
        </p>
        <p className="mt-4 text-[10.5px] font-bold uppercase tracking-[.18em] text-[#0b363c]/70 [text-shadow:0_0_14px_rgba(237,245,249,.95),0_0_4px_rgba(237,245,249,.9)] max-[600px]:mt-3">
          One DNA sample · 40+ cancers
        </p>
      </div>
      <Logo className="absolute bottom-6 left-7 h-[14px] w-auto max-[600px]:left-6" />
      {/* frosted findings card */}
      <div className="absolute bottom-6 right-6 w-[54%] max-w-[224px] rounded-2xl bg-white/58 p-4 ring-1 ring-white/75 backdrop-blur-xl shadow-[0_22px_46px_-20px_rgba(15,42,54,.55),inset_0_1px_0_rgba(255,255,255,.8)] max-[600px]:bottom-5 max-[600px]:right-5 max-[600px]:w-[58%] max-[600px]:p-3.5">
        <div className="flex items-center gap-2.5">
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[#E7BFD8]/90 text-[#7a2f5c] shadow-[inset_0_1px_0_rgba(255,255,255,.5)]">
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor">
              <path d="M12 21s-7-4.5-7-10a4.5 4.5 0 0 1 8.5-2A4.5 4.5 0 0 1 19 11c0 5.5-7 10-7 10Z" />
            </svg>
          </span>
          <div className="min-w-0">
            <div className="text-[12px] font-semibold leading-none tracking-[-.01em] text-ink">Hereditary cancer</div>
            <div className="mt-1.5 text-[10.5px] leading-none text-muted">40+ genes read</div>
          </div>
        </div>
        <div className="mt-3.5 grid gap-2">
          {(
            [
              ["BRCA2", 72, "#D9A22B", "Elevated", "bg-[#E4B73B]/20 text-[#8a6200]"],
              ["Lynch (MLH1)", 24, "#35B34A", "Typical", "bg-[#35B34A]/16 text-[#1b7a35]"],
            ] as const
          ).map(([g, pct, bar, v, pill]) => (
            <div key={g}>
              <div className="flex items-center justify-between gap-2">
                <span className="min-w-0 truncate text-[11px] font-medium text-ink-2">{g}</span>
                <span className={`shrink-0 rounded-full px-2 py-[2px] text-[9.5px] font-bold ${pill}`}>{v}</span>
              </div>
              <div className="mt-1.5 h-[3px] overflow-hidden rounded-full bg-[#0f2a36]/[.1]">
                <div className="h-full rounded-full" style={{ width: `${pct}%`, background: bar }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* Cover 2: dark editorial — emerald-graded scrim, serif deck over a set headline,
   slim glass marker bar along the bottom */
function CoverEditorial() {
  return (
    <div className={`${coverBox} bg-[#16241d]`}>
      <img src="/hero.jpg" alt="" loading="lazy" className={`${coverImg} object-[center_30%]`} />
      <div className="absolute inset-0 bg-[linear-gradient(178deg,rgba(7,18,13,.66)_0%,rgba(7,18,13,.3)_36%,rgba(7,18,13,.1)_54%,rgba(7,18,13,.68)_100%)]" />
      <div className="absolute inset-0 [background:radial-gradient(130%_95%_at_50%_42%,transparent_55%,rgba(4,12,8,.42)_100%)]" />
      <div className="absolute inset-x-7 top-7 max-[600px]:inset-x-6 max-[600px]:top-6">
        <p className={`${SERIF} text-[19px] italic tracking-[.01em] text-[#cfe4d3]`}>Fatigue is a signal</p>
        <div className="mt-3 h-px w-10 bg-white/35" />
        <p className="mt-4 max-w-[86%] text-[24px] font-semibold leading-[1.15] tracking-[-.015em] text-white [text-shadow:0_1px_28px_rgba(0,0,0,.3)] max-[1100px]:text-[21px]">
          The way we test for <span className="whitespace-nowrap">everyday tiredness</span> needs to change
        </p>
      </div>
      <Logo onDark className="absolute right-7 top-7 h-[13px] w-auto opacity-90 max-[600px]:right-6 max-[600px]:top-6" />
      {/* slim glass marker bar */}
      <div className="absolute inset-x-6 bottom-6 flex items-center justify-between gap-3 rounded-full bg-white/[.1] py-2.5 pl-5 pr-5 ring-1 ring-white/[.22] backdrop-blur-md max-[600px]:inset-x-5 max-[600px]:bottom-5">
        <span className="shrink-0 text-[10px] font-bold uppercase tracking-[.18em] text-white/80 max-[1100px]:hidden">
          The fatigue four
        </span>
        <span className="min-w-0 truncate text-[11.5px] font-medium tracking-[.01em] text-white/95">
          Ferritin · TSH · Vitamin D · B12
        </span>
      </div>
    </div>
  );
}

/* Cover 3: journal masthead — hairline rule, framed field with corner ticks,
   headline words distributed edge to edge like a printed cover */
function CoverJournal() {
  return (
    <div className={`${coverBox} bg-[#2c3a18]`}>
      <img src="/kiwi-bg.jpg" alt="" loading="lazy" className={coverImg} />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(8,16,10,.52)_0%,rgba(8,16,10,.16)_36%,rgba(8,16,10,.46)_100%)]" />
      <div className="absolute inset-0 [background:radial-gradient(120%_90%_at_50%_45%,transparent_52%,rgba(5,12,7,.5)_100%)]" />
      {/* center veil so the distributed headline holds against the bright kiwi core */}
      <div className="absolute inset-0 [background:radial-gradient(58%_48%_at_50%_53%,rgba(6,14,9,.4)_0%,transparent_72%)]" />
      {/* masthead + hairline */}
      <div className="absolute inset-x-7 top-6 max-[600px]:inset-x-6">
        <div className="flex items-center justify-between">
          <span className="flex items-baseline gap-2">
            <span className="text-[9.5px] font-medium uppercase tracking-[.24em] text-white/70">The</span>
            <Logo onDark className="h-[13px] w-auto" />
            <span className={`${SERIF} text-[14px] italic text-white/95`}>Journal</span>
          </span>
          <span className="text-[9.5px] font-bold uppercase tracking-[.26em] text-white/90">Issue 03</span>
        </div>
        <div className="mt-3 h-px bg-white/25" />
      </div>
      {/* framed field with corner ticks */}
      <div className="absolute inset-x-6 bottom-6 top-[68px] border border-white/35 max-[600px]:inset-x-5 max-[600px]:bottom-5">
        <span className="absolute -left-px -top-px h-2 w-2 border-l-2 border-t-2 border-white/90" />
        <span className="absolute -right-px -top-px h-2 w-2 border-r-2 border-t-2 border-white/90" />
        <span className="absolute -bottom-px -left-px h-2 w-2 border-b-2 border-l-2 border-white/90" />
        <span className="absolute -bottom-px -right-px h-2 w-2 border-b-2 border-r-2 border-white/90" />
        <span className="absolute bottom-2.5 left-1/2 h-[3px] w-[14px] -translate-x-1/2 bg-white/60" />
      </div>
      {/* distributed headline */}
      <div className="absolute inset-x-11 top-[54%] -translate-y-1/2 text-white [text-shadow:0_1px_2px_rgba(5,12,7,.65),0_2px_24px_rgba(0,0,0,.4)] max-[600px]:inset-x-10">
        <div className="grid gap-2.5 text-[21px] font-semibold leading-none tracking-[-.01em] max-[1100px]:text-[19px]">
          <div className="flex items-baseline justify-between">
            <span>How</span>
            <span>many</span>
            <span className={`${SERIF} text-[23px] font-normal italic max-[1100px]:text-[21px]`}>nutrients</span>
          </div>
          <div className="flex items-baseline justify-between">
            <span>actually</span>
            <span className={`${SERIF} text-[23px] font-normal italic max-[1100px]:text-[21px]`}>reach</span>
          </div>
          <div className="flex items-baseline justify-between">
            <span>your</span>
            <span>cells?</span>
          </div>
        </div>
      </div>
    </div>
  );
}

interface Post {
  cat: string;
  date: string;
  title: string;
  href: string; // thematically relevant existing page (no blog CMS yet)
  Cover: () => React.ReactElement;
}
const POSTS: readonly Post[] = [
  { cat: "Health facts", date: "Jan 28, 2026", title: "The Fatigue Checklist: Four Blood Markers Worth Testing", href: "/shop-tests", Cover: CoverEditorial },
  { cat: "Health facts", date: "Dec 18, 2025", title: "Vitamin D, B12 and the Nutrients Most Diets Miss", href: "/shop-tests", Cover: CoverJournal },
];
export function HealthFacts() {
  return (
    <Section id="health-facts">
      <Wrap>
        <Reveal className="mb-12 flex items-end justify-between gap-6 max-[600px]:mb-9">
          <h2 className="font-48 font-semibold tracking-[-.03em] max-[600px]:font-36">Health Facts</h2>
          {/* placeholder: a blog index would live here once articles ship */}
          <a
            href="#health-facts"
            className="shrink-0 rounded-full border border-hair-strong bg-white px-6 py-3 font-15 font-semibold text-ink transition-colors hover:border-brand/55 hover:bg-[#ecf7ee]"
          >
            See all
          </a>
        </Reveal>
        <div className="grid grid-cols-3 gap-7 max-[900px]:grid-cols-1 max-[900px]:gap-10">
          {POSTS.map(({ cat, date, title, href, Cover }, i) => (
            <Reveal key={title} delay={i * 70}>
              <a href={href} className="group block">
                <Cover />
                <div className="mt-5 flex items-center gap-2 font-13 text-muted-2">
                  <span className="font-medium text-muted">{cat}</span>
                  <span aria-hidden>·</span>
                  <span>{date}</span>
                </div>
                <h3 className="mt-3 font-24 font-semibold leading-[1.22] tracking-[-.02em] text-ink transition-colors group-hover:text-accentink max-[600px]:font-22">
                  {title}
                </h3>
                <div className="mt-5 flex items-center gap-2.5">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-emerald">
                    <LeafMark className="h-4 w-4" />
                  </span>
                  <span className="font-14 font-medium text-ink-2">Mr Yoda Team</span>
                </div>
              </a>
            </Reveal>
          ))}
        </div>
      </Wrap>
    </Section>
  );
}

/* ---------- Close (final conversion: one headline, two buttons, nothing else) ----------
   Full-photo band: the member with his results, subject held to the right, copy on the
   left. Edge fades melt the photo into the section base so it reads as one dark field. */
export function HomeClose() {
  return (
    <section className="bg-[#f2f4ef] py-[clamp(96px,10vw,150px)] max-[600px]:py-16">
      <Wrap>
        <Reveal className="mx-auto max-w-[920px] text-center">
          <Reveal as="h2" variant="words" className="font-80 font-semibold leading-[1.0] tracking-[-.04em] text-ink max-[900px]:font-48 max-[600px]:font-40">
            The test you keep putting off takes less time than reading this page.
          </Reveal>
          <p className="mx-auto mt-7 max-w-[560px] font-18 leading-[1.6] text-muted max-[600px]:mt-5">
            Two minutes to book. A phlebotomist tomorrow. Answers by the day after.
          </p>
          <div className="mt-11 flex flex-wrap items-center justify-center gap-4 max-[600px]:mt-9">
            <a
              href="/shop-tests"
              className="group inline-flex items-center gap-2.5 rounded-full bg-brand px-9 py-4 font-16 font-semibold text-white transition-colors hover:bg-[#2a9d40]"
            >
              Book a Test
              <ArrowRight className="h-4 w-4" />
            </a>
            <a
              href="/account"
              className="inline-flex items-center gap-2.5 rounded-full border border-hair-strong bg-white px-9 py-4 font-16 font-semibold text-ink transition-colors hover:bg-white/70"
            >
              Get the App
            </a>
          </div>
        </Reveal>
      </Wrap>
    </section>
  );
}
