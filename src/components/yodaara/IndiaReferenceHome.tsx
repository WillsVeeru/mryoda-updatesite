"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import BookLink from "./BookLink";
import { CallbackButton } from "./CallbackRequest";
import { VideoDialog } from "./VideoDialog";
import MaterialIcon, { ArrowRight } from "./MaterialIcon";
import LineIcon from "./LineIcon";
import { handwritten } from "@/lib/yodaara/fonts";
import { YODAARA_FAQS } from "@/lib/faq-data";
import {
  heroIndia,
  trustIndia,
  bookingIndia,
  systemsIndia,
  waysIndia,
  fratIndia,
  myHealthIndia,
  founderIndia,
  signsIndia,
  closingIndia,
} from "@/lib/yodaara/content";

gsap.registerPlugin(ScrollTrigger, SplitText);

/* ---------- Yodaara India home, laid out after roveia.com (user, 15–16 Oct: "pure 100% reference match") ----------
   One reference pattern per section, in Yodaara's own order, with Yodaara's copy, Poppins, type sizes and
   palette (no reference colours or sizes):
     hero ............ rounded panel, centred headline, stat · photo card · text + button, "Included" strip;
                       on desktop the photo card opens to fill the panel as you scroll (pinned)
     trust points .... the big numbered word list ("Who we work with")
     what you get .... the steps panel ("3 step growth program"), light
     body systems .... the pinned list ("Trusted by"), one system at a time, each with its own image (after cosmos.so)
     ways to start ... the card row ("What we do"), each card a full image
     FRAT · My Health · founder ... the stacked photo cards ("case studies")
     signs ........... floating cards around a centred headline ("Hear from founders")
     FAQ ............. title left, round + rows right
     closing ......... centred headline over soft waves
   Motion: Lenis (IndiaSmoothScroll), SplitText line masks on headings, ScrollTrigger batches, pins and scrubs.
   Reduced motion shows every section in its final state. Nothing is cropped except photos inside their frames. */

const TILE_ICONS = ["flask", "nodes", "home", "counsellor", "calendar"];
/* the trust ticker's icons, in trustIndia's order: home collection, doctor-led, report time, My Health */
const TRUST_ICONS = ["home", "record_voice_over", "schedule", "smartphone"] as const;
const SIGN_ICONS = [
  "visibility",
  "chat_bubble",
  "record_voice_over",
  "repeat",
  "hearing",
  "groups",
] as const;

/* the stacked FRAT / My Health cards and the three "Start where you are" cards, in the same still-life style
   (user, 16 Oct); bg is each image's own backdrop colour, which the card takes so the copy sits on it seamlessly */
const CARD_ART = {
  frat: { src: "/yodaara/images/cards/10-frat-card.webp", bg: "#e8e3dd" },
  myHealth: {
    src: "/yodaara/images/cards/11-myhealth-card.webp",
    bg: "#e8e5e0",
  },
};
const WAY_ART = [
  { src: "/yodaara/images/cards/12-way-screening.webp", bg: "#e2ddd7" },
  { src: "/yodaara/images/cards/13-way-frat.webp", bg: "#e8e3df" },
  { src: "/yodaara/images/cards/14-way-panel.webp", bg: "#261910" },
];
/* a soft wash of the card's own colour rising from the bottom, so the copy reads over the image's lower half */
function veil(hex: string, reach = 0.68) {
  const n = parseInt(hex.slice(1), 16);
  const rgb = `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
  return `linear-gradient(0deg, rgba(${rgb},.96) 0%, rgba(${rgb},.8) ${Math.round(reach * 58)}%, rgba(${rgb},0) ${Math.round(reach * 100)}%)`;
}

/* one image per body system, in the order of systemsIndia.cards (user, 16 Oct, after cosmos.so/e/329535669: soft 3D
   still lifes on a light backdrop). bg is each image's own backdrop colour, so the panel can take it and the image's
   feathered edges disappear; focus is the phone square's object-position (a square shows 56% of the 16:9 frame, and
   "100%" shows its right 56%, where the -v2 objects sit). Sources and prompts:
   01_Projects/Active/MrYoda/Website/05_Assets/Site images/Yodaara India - body systems - 2026-10-16. 01 and 02 were
   redone the same day (-v2): their first helix and brain filled the frame and ran into the copy, so each was rendered
   small and centred, then set into the lower right in code (compose-v2.py) on its own backdrop; 03's existing render
   was moved the same way, since its cog sat on the line of copy */
const SYS_ART = [
  {
    src: "/yodaara/images/systems/01-genetic.webp",
    bg: "#e4dfda",
    focus: "100% 50%",
  },
  {
    src: "/yodaara/images/systems/02-folate-brain.webp",
    bg: "#e8e4dd",
    focus: "100% 50%",
  },
  {
    src: "/yodaara/images/systems/03-metabolic.webp",
    bg: "#e6e0d8",
    focus: "100% 50%",
  },
  {
    src: "/yodaara/images/systems/04-immune.webp",
    bg: "#edeae4",
    focus: "82% 58%",
  },
  {
    src: "/yodaara/images/systems/05-nutrition.webp",
    bg: "#ebe6e0",
    focus: "65% 58%",
  },
  {
    src: "/yodaara/images/systems/06-gut.webp",
    bg: "#f0ece7",
    focus: "82% 62%",
  },
  {
    src: "/yodaara/images/systems/07-toxin.webp",
    bg: "#e7e1da",
    focus: "66% 72%",
  },
  {
    src: "/yodaara/images/systems/08-oxidative.webp",
    bg: "#e6e1da",
    focus: "80% 72%",
  },
];

function splitAccent(text: string, from: string): [string, string] {
  const i = text.indexOf(from);
  return i > 0 ? [text.slice(0, i), text.slice(i)] : [text, ""];
}

/* the body-systems panel keeps its own active index (16 Oct audit): stepping 01 → 08 used to re-render the whole page from
   the top, a 50–100 ms task on a mid-range phone at every step; now only this section re-renders. The page's scroll code
   steps it through setterRef. */
function SystemsPanel({
  setterRef,
}: {
  setterRef: { current: (i: number) => void };
}) {
  const [active, setActive] = useState(0);
  const systems = systemsIndia.cards;
  useEffect(() => {
    setterRef.current = setActive;
  }, [setterRef]);
  return (
    <section
      aria-labelledby="rv-sys-h"
      className="rv-systems relative overflow-hidden rounded-[28px] text-ink transition-colors duration-1000 lg:rounded-[40px]"
      style={{ backgroundColor: SYS_ART[active].bg }}
    >
      {/* desktop: the active system's image fills the free lower-right corner and crossfades as the list moves on;
          its top and left edges melt into the panel, which takes the image's own backdrop colour */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 hidden lg:block"
      >
        {SYS_ART.map((art, i) => (
          <div
            key={art.src}
            className={`rv-sys-art absolute bottom-0 right-0 aspect-[16/9] w-[36%] xl:w-[56%] origin-[70%_70%] transition-[opacity,transform] duration-[1200ms] ease-[cubic-bezier(.22,.7,.3,1)] ${i === active ? "scale-100 opacity-100" : "scale-[1.06] opacity-0"}`}
          >
            <Image
              src={art.src}
              alt=""
              fill
              sizes="(min-width: 1280px) 56vw, 46vw"
              className="object-cover"
            />
          </div>
        ))}
      </div>
      <div className="site-container relative grid gap-12 py-20 lg:min-h-[calc(100svh-40px)] lg:grid-cols-[1.25fr_1fr] lg:items-center lg:gap-16 lg:py-24">
        {/* the list: every system on phones, each with its image; on desktop the active one sits in the middle, full strength */}
        {/* reduced motion (no pin): every system is listed in full, with its line, instead of the stepping window */}
        <div className="relative hidden motion-reduce:block lg:block lg:h-[440px] lg:overflow-hidden lg:motion-reduce:h-auto lg:motion-reduce:overflow-visible">
          <ol
            className="space-y-5 lg:absolute lg:inset-x-0 lg:top-[188px] lg:space-y-0 lg:transition-transform lg:duration-700 lg:ease-[cubic-bezier(.22,.7,.3,1)] lg:[transform:translateY(var(--rv-shift))] lg:motion-reduce:static lg:motion-reduce:space-y-6 lg:motion-reduce:[transform:none]"
            style={{ ["--rv-shift" as string]: `${-active * 64}px` }}
          >
            {systems.map((s, i) => (
              <li
                key={s.name}
                className={`flex items-center gap-4 lg:h-16 lg:transition-opacity lg:duration-500 lg:motion-reduce:h-auto ${i === active ? "lg:opacity-100" : "lg:opacity-30 lg:motion-reduce:opacity-100"}`}
              >
                <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-[16px] lg:hidden">
                  <Image
                    src={SYS_ART[i].src}
                    alt=""
                    fill
                    sizes="64px"
                    className="object-cover"
                    style={{ objectPosition: SYS_ART[i].focus }}
                  />
                </span>
                <div>
                  <p className="text-[clamp(22px,2vw,30px)] font-medium leading-[1.15] tracking-[-0.02em] text-ink lg:whitespace-nowrap">
                    {s.name}
                  </p>
                  <p className="mt-1.5 text-[15px] leading-[1.55] text-ink-soft lg:hidden lg:motion-reduce:block">
                    {s.count} {s.count === 1 ? "test" : "tests"} · {s.line}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        {/* the copy sits at the top on desktop, clear of the image in the lower right; first on phones */}
        <div className="order-first lg:order-none lg:self-start lg:pt-4">
          <h2 id="rv-sys-h" data-rv-split className="t-h2">
            {systemsIndia.headline}
          </h2>
          <p
            data-rv-fade
            className="mt-6 max-w-[520px] text-[clamp(17px,1.25vw,19px)] leading-[1.55] text-ink-soft"
          >
            {systemsIndia.body}
          </p>
          <div
            aria-live="polite"
            className="mt-10 hidden max-w-[520px] border-t border-ink/15 pt-6 lg:block lg:motion-reduce:hidden"
          >
            <p className="text-[14px] text-ink-soft">
              {String(active + 1).padStart(2, "0")} /{" "}
              {String(systems.length).padStart(2, "0")} ·{" "}
              {systems[active].count}{" "}
              {systems[active].count === 1 ? "test" : "tests"}
            </p>
            <p
              key={systems[active].name}
              className="rv-sys-line mt-2 text-[18px] leading-[1.5] text-ink"
            >
              {systems[active].line}
            </p>
          </div>
          <div data-rv-fade className="mt-8 hidden motion-reduce:block lg:block">
            <Link href="/yodaara/panel/" className="ybtn ybtn-primary">
              {systemsIndia.link}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          {/* phones and tablets (concept A, 16 Oct): one pinned screen. The active system's image on top, where it is
              and how far along, its name and line, then the button; scrolling steps through all eight */}
          <div className="rv-sys-stage mt-10 flex h-[calc(100svh-100px)] flex-col justify-center lg:hidden motion-reduce:hidden">
            <div className="relative aspect-square max-h-[calc(100svh-390px)] min-h-[150px] w-full overflow-hidden rounded-[22px]">
              {SYS_ART.map((art, i) => (
                <div
                  key={art.src}
                  aria-hidden
                  className={`absolute inset-0 transition-[opacity,transform] duration-700 ease-[cubic-bezier(.22,.7,.3,1)] ${i === active ? "scale-100 opacity-100" : "scale-[1.06] opacity-0"}`}
                >
                  <Image
                    src={art.src}
                    alt=""
                    fill
                    sizes="(min-width: 768px) 90vw, 100vw"
                    className="object-cover"
                    style={{ objectPosition: art.focus }}
                  />
                </div>
              ))}
            </div>
            <div className="mt-6 flex items-center justify-between gap-4">
              <p className="text-[14px] tabular-nums text-ink-soft">
                {String(active + 1).padStart(2, "0")} /{" "}
                {String(systems.length).padStart(2, "0")} ·{" "}
                {systems[active].count}{" "}
                {systems[active].count === 1 ? "test" : "tests"}
              </p>
              <div aria-hidden className="flex items-center gap-1.5">
                {systems.map((sys, i) => (
                  <span
                    key={sys.name}
                    className={`h-1.5 rounded-full transition-all duration-500 ${i === active ? "w-5 bg-ink" : "w-1.5 bg-ink/25"}`}
                  />
                ))}
              </div>
            </div>
            <div aria-live="polite" className="mt-3 min-h-[128px]">
              <p
                key={systems[active].name}
                className="rv-sys-line text-[clamp(22px,6vw,26px)] font-medium leading-[1.2] tracking-[-0.02em] text-ink"
              >
                {systems[active].name}
              </p>
              <p
                key={`${systems[active].name}-line`}
                className="rv-sys-line mt-2 text-[15px] leading-[1.55] text-ink-soft"
              >
                {systems[active].line}
              </p>
            </div>
            <Link
              href="/yodaara/panel/"
              className="ybtn ybtn-primary mt-4 w-full whitespace-nowrap max-[360px]:px-5"
            >
              {systemsIndia.link}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function IndiaReferenceHome() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const setSystem = useRef<(i: number) => void>(() => {});
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const systems = systemsIndia.cards;
  const [lead, accent] = splitAccent(heroIndia.headline, "your child");

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const mm = gsap.matchMedia(root);

    /* the pins go first: ScrollTrigger works out every later start from the space the pins above it add */
    mm.add(
      "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
      () => {
        // hero: the photo card itself grows until it fills the whole panel, and the copy turns cream over it
        const hero = root.querySelector<HTMLElement>(".rv-hero");
        const card = root.querySelector<HTMLElement>(".rv-hero-card");
        const fill = root.querySelector<HTMLElement>(".rv-hero-fill");
        if (hero && card && fill) {
          // the card's box inside the hero, from layout offsets so the entrance tween's shift is not counted
          const box = () => {
            let x = 0;
            let y = 0;
            let n: HTMLElement | null = card;
            while (n && n !== hero) {
              x += n.offsetLeft;
              y += n.offsetTop;
              n = n.offsetParent as HTMLElement | null;
            }
            return { x, y, w: card.offsetWidth, h: card.offsetHeight };
          };
          gsap.set(card, { autoAlpha: 0 });
          gsap.fromTo(
            fill,
            { autoAlpha: 0 },
            { autoAlpha: 1, duration: 1, ease: "power2.out", delay: 0.25 },
          );
          /* the photo grows over GROW% of a screen of scrolling, then the panel stays pinned, fully open, for another
             HOLD% (about 2–3 scroll gestures, user 16 Oct) before it lets go and scrolls on; the same in reverse */
          const GROW = 85;
          const HOLD = 110;
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: hero.parentElement,
              start: "top top",
              end: `+=${GROW + HOLD}%`,
              scrub: 0.6,
              pin: true,
              anticipatePin: 1,
              invalidateOnRefresh: true,
            },
          });
          tl.fromTo(
            fill,
            {
              left: () => box().x,
              top: () => box().y,
              width: () => box().w,
              height: () => box().h,
              borderRadius: 24,
            },
            {
              left: 0,
              top: 0,
              width: () => hero.offsetWidth,
              height: () => hero.offsetHeight,
              borderRadius: 0,
              ease: "none",
            },
            0,
          )
            .to(
              fill.querySelector(".rv-hero-shade"),
              { opacity: 1, ease: "none" },
              0,
            )
            .to(
              hero.querySelectorAll("[data-rv-ink]"),
              { color: "#faf5ec", ease: "none" },
              0,
            )
            .to(
              hero.querySelectorAll("[data-rv-hero-fade]"),
              { opacity: 0, ease: "none" },
              0,
            );
          /* the CTA's rainbow comes on by itself the moment the photo has filled the panel (user, 16 Oct), read off the
             timeline's own time so it lands with the scrubbed motion, not with the raw scroll; scrolling back above
             that point turns it off again */
          const grown = tl.duration();
          const cta = hero.querySelector<HTMLElement>(".rv-hero-cta");
          tl.eventCallback("onUpdate", () => {
            if (cta) cta.dataset.lit = String(tl.time() >= grown - 0.001);
          });
          // the hold: nothing moves, the open photo stays put while the scroll runs on
          tl.to({}, { duration: (tl.duration() * HOLD) / GROW });
        }

        // body systems: the panel holds while the list, the copy and the image step through all eight systems together
        const sys = root.querySelector<HTMLElement>(".rv-systems");
        if (sys) {
          const n = systems.length;
          ScrollTrigger.create({
            trigger: sys.parentElement,
            start: "top top",
            // about one screen of scroll per system (2–3 gestures, user 16 Oct), so each one can be read before the next
            end: `+=${n * 100}%`,
            pin: true,
            onUpdate: (self) =>
              setSystem.current(Math.min(n - 1, Math.floor(self.progress * n))),
          });
        }

        // FRAT · My Health · founder: the stack is pinned and each card holds, fully readable, for about one screen of
        // scrolling (2–3 wheel gestures) before the next slides up over it, slower than the scroll, while the one
        // underneath eases back; the founder card holds a little before the stack lets go. All of it is scroll
        // distance (scrubbed), so reverse scrolling plays it backwards (user, 16 Oct).
        const stack = root.querySelector<HTMLElement>(".rv-stack");
        const cards = stack
          ? gsap.utils.toArray<HTMLElement>(stack.querySelectorAll(".rv-card"))
          : [];
        if (stack && cards.length > 1) {
          const HOLD = 1;
          const SLIDE = 1.3;
          const LAST_HOLD = 0.6;
          const units =
            HOLD + (cards.length - 1) * (SLIDE + HOLD) - HOLD + LAST_HOLD;
          stack.classList.add("rv-stack-pinned");
          const tl = gsap.timeline({
            defaults: { ease: "power2.inOut" },
            scrollTrigger: {
              trigger: stack,
              start: "top top",
              end: () => `+=${units * window.innerHeight}`,
              pin: true,
              scrub: 0.8,
              anticipatePin: 1,
              invalidateOnRefresh: true,
            },
          });
          tl.to({}, { duration: HOLD });
          cards.slice(1).forEach((card, k) => {
            const under = cards[k].querySelector(".rv-card-inner");
            tl.fromTo(
              card,
              { y: () => window.innerHeight },
              { y: 0, duration: SLIDE },
            );
            if (under)
              tl.to(
                under,
                { scale: 0.94, opacity: 0.55, duration: SLIDE },
                "<",
              );
            tl.to({}, { duration: k === cards.length - 2 ? LAST_HOLD : HOLD });
          });
        }

        return () => stack?.classList.remove("rv-stack-pinned");
      },
    );

    /* phones and tablets: FRAT · My Health · founder as a native card deck (user, 16 Oct, concept A). Each card is sticky
       (CSS, .rv-stack under 1024px): one that is taller than the screen scrolls to its own end first, so every line is
       read, then holds there while the next card slides up over it; the card underneath eases back as it is covered.
       The deck's stick point needs each card's height, kept in --rv-card-h. All of it is scroll position, so it runs the
       same both ways; reduced motion keeps the sticky deck without the ease-back. */
    mm.add("(max-width: 1023.98px)", () => {
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      // body systems: the stage holds under the header for most of a screen of scrolling per system, stepping 01 → 08
      // (reduced motion shows the plain list instead, CSS motion-reduce)
      const stage = root.querySelector<HTMLElement>(".rv-sys-stage");
      if (stage && !still) {
        const n = systems.length;
        ScrollTrigger.create({
          trigger: stage,
          start: "top 88px",
          end: `+=${n * 85}%`,
          pin: true,
          onUpdate: (self) =>
            setSystem.current(Math.min(n - 1, Math.floor(self.progress * n))),
        });
      }
      const cards = gsap.utils.toArray<HTMLElement>(
        root.querySelectorAll(".rv-stack .rv-card"),
      );
      const ro = new ResizeObserver(() => {
        cards.forEach((c) =>
          c.style.setProperty("--rv-card-h", `${c.offsetHeight}px`),
        );
        ScrollTrigger.refresh();
      });
      cards.forEach((c) => ro.observe(c));
      if (!still)
        cards.slice(1).forEach((card, k) => {
          const under = cards[k].querySelector(".rv-card-inner");
          if (!under) return;
          // darkened by an overlay (--rv-dim), not faded: a see-through card would show the one under it
          gsap.to(under, {
            scale: 0.92,
            "--rv-dim": 1,
            ease: "none",
            scrollTrigger: {
              trigger: card,
              start: "top bottom",
              end: "top 30%",
              scrub: true,
            },
          });
        });
      return () => {
        ro.disconnect();
        cards.forEach((c) => c.style.removeProperty("--rv-card-h"));
      };
    });

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // hero: the copy settles in once. Under 1024 the photo does not grow, so the CTA's rainbow comes on once the
      // hero has settled in (on desktop the grow timeline above lights it)
      const lightCta = !window.matchMedia("(min-width: 1024px)").matches;
      gsap.from(root.querySelectorAll("[data-rv-hero-in]"), {
        opacity: 0,
        y: 24,
        duration: 1,
        ease: "power3.out",
        stagger: 0.08,
        delay: 0.1,
        onComplete: () => {
          const cta = root.querySelector<HTMLElement>(".rv-hero-cta");
          if (lightCta && cta) cta.dataset.lit = "true";
        },
      });

      // on desktop the stacked cards move under a pin (below), so their copy is shown as it is, not scroll-revealed
      const desk = window.matchMedia("(min-width: 1024px)").matches;
      const inStack = (el: Element) => desk && !!el.closest(".rv-stack");

      // headings rise line by line from behind a mask
      root.querySelectorAll<HTMLElement>("[data-rv-split]").forEach((h) => {
        if (inStack(h)) return;
        SplitText.create(h, {
          type: "lines",
          mask: "lines",
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.lines, {
              yPercent: 105,
              duration: 1.05,
              ease: "power4.out",
              stagger: 0.09,
              scrollTrigger: { trigger: h, start: "top 88%", once: true },
            }),
        });
      });

      // everything else fades up with whatever enters beside it
      const fades = gsap.utils
        .toArray<HTMLElement>(root.querySelectorAll("[data-rv-fade]"))
        .filter((el) => !inStack(el));
      gsap.set(fades, { opacity: 0, y: 28 });
      ScrollTrigger.batch(fades, {
        start: "top 88%",
        once: true,
        onEnter: (batch) =>
          gsap.to(batch, {
            opacity: 1,
            y: 0,
            duration: 0.9,
            ease: "power2.out",
            stagger: 0.08,
            overwrite: true,
          }),
      });

      // the dark steps panel: each step lights up as it reaches the middle of the screen
      root.querySelectorAll<HTMLElement>(".rv-step").forEach((step) => {
        gsap.fromTo(
          step,
          { opacity: 0.28 },
          {
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: step,
              start: "top 82%",
              end: "top 48%",
              scrub: true,
            },
          },
        );
      });
    });

    return () => mm.revert();
  }, [systems.length]);

  return (
    <div ref={rootRef} className="rv-home bg-paper text-ink">
      {/* ---------------- HERO ---------------- */}
      {/* the pin holds this margin-free wrapper; the panel's inset is its padding, so it keeps both side margins while pinned */}
      <div className="rv-hero-pin px-2 pt-2 lg:px-5 lg:pt-3">
        <section
          aria-labelledby="rv-hero-h"
          className="rv-hero relative overflow-hidden rounded-[28px] bg-cream lg:rounded-[40px]"
        >
          {/* the growing photo (desktop motion only): it starts on the card's exact box, the card shows its own photo otherwise */}
          <div
            aria-hidden
            className="rv-hero-fill invisible absolute left-0 top-0 z-[1] overflow-hidden"
          >
            <Image
              src="/yodaara/images/hero-child-in.jpg"
              alt=""
              fill
              priority
              sizes="100vw"
              className="object-cover object-[50%_30%]"
            />
            <div className="rv-hero-shade absolute inset-0 bg-[#2b2118]/55 opacity-0" />
          </div>

          <div className="site-container relative z-10 flex min-h-[calc(100svh-16px)] lg:min-h-[calc(100svh-24px)] flex-col pb-8 pt-24 sm:pt-28 lg:pb-10 lg:pt-36">
            <h1
              id="rv-hero-h"
              data-rv-hero-in
              data-rv-ink
              className="mx-auto max-w-[960px] text-center text-[clamp(32px,9vw,40px)] font-medium leading-[1.1] tracking-[-0.03em] text-ink sm:text-[clamp(38px,4.2vw,62px)] sm:leading-[1.07]"
            >
              {lead}
              {accent && (
                <span data-rv-ink className="text-accentink">
                  {accent}
                </span>
              )}
            </h1>

            {/* phones and tablets (16 Oct audit): the first screen is headline, photo and the booking buttons, in thumb reach;
                the 21-tests stat and the included list follow just below. Desktop keeps stat · photo · copy in one row */}
            <div className="mt-8 grid grid-cols-[minmax(0,1fr)] items-center gap-6 sm:mt-10 sm:gap-8 lg:mt-14 lg:grid-cols-[0.75fr_minmax(0,1.4fr)_1.15fr] lg:gap-12">
              {/* stat */}
              <div data-rv-hero-in className="order-3 text-center lg:order-1 lg:text-left">
                <span data-rv-ink className="text-accentink">
                  <LineIcon name="nodes" className="h-7 w-7" />
                </span>
                <p
                  data-rv-ink
                  className="mt-3 text-[clamp(40px,4vw,58px)] font-medium leading-none tracking-[-0.03em] text-ink"
                >
                  21
                </p>
                <p
                  data-rv-ink
                  className="mt-3 text-[16px] font-medium text-ink"
                >
                  tests across 8 body systems
                </p>
                <p data-rv-ink className="mt-1 text-[14px] text-ink-soft">
                  One sample, collected at home
                </p>
              </div>

              {/* photo card */}
              <div data-rv-hero-in className="relative order-1 lg:order-2">
                <div className="rv-hero-card relative aspect-[4/3] max-h-[max(150px,calc(100svh-450px))] w-full overflow-hidden rounded-[24px] bg-cream-deep sm:aspect-[16/10] sm:max-h-none">
                  <Image
                    src="/yodaara/images/hero-child-in.jpg"
                    alt="A young child looking up and smiling"
                    fill
                    loading="eager"
                    fetchPriority="high"
                    sizes="(min-width: 1024px) 46vw, 100vw"
                    className="object-cover object-[50%_30%]"
                  />
                </div>
                <p
                  aria-hidden
                  data-rv-hero-fade
                  className={`${handwritten.className} pointer-events-none absolute -top-9 right-2 -rotate-[7deg] text-right text-[24px] leading-[1.05] text-accentink lg:-right-6 lg:-top-12 lg:text-[28px]`}
                >
                  {heroIndia.note.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </p>
              </div>

              {/* text + button */}
              <div data-rv-hero-in className="order-2 text-center lg:order-3 lg:text-left">
                <p
                  data-rv-ink
                  className="mx-auto max-w-[340px] text-[15px] leading-[1.6] text-ink-soft lg:mx-0 lg:max-w-[320px]"
                >
                  {heroIndia.subline}
                </p>
                <Link
                  href="/yodaara/panel/"
                  className="rv-hero-cta ybtn ybtn-primary mt-6 w-full max-w-[420px] whitespace-nowrap max-[374px]:px-4 sm:w-auto"
                >
                  {heroIndia.primary}
                  {/* under 375px the label alone fills the button, so the arrow steps out rather than wrap the label */}
                  <ArrowRight className="h-4 w-4 shrink-0 max-[374px]:hidden" />
                </Link>
                <div className="mt-4">
                  <BookLink item="screening" className="yd-text-link">
                    <span data-rv-ink>{heroIndia.secondary}</span>
                  </BookLink>
                </div>
                <p data-rv-ink className="mt-3 text-[13px] text-ink-soft">
                  {heroIndia.microcopy}
                </p>
              </div>
            </div>

            {/* the "Included" strip, like the reference's partner row */}
            <div
              data-rv-hero-in
              data-rv-hero-fade
              className="mt-auto flex flex-col items-center gap-4 pt-12 lg:flex-row lg:items-center lg:gap-8 lg:pr-[240px]"
            >
              <p className="shrink-0 text-[14px] text-ink-soft">
                Included with the booking:
              </p>
              <ul
                aria-label="Included with the booking"
                className="flex flex-col items-center gap-3 sm:flex-row sm:flex-wrap sm:justify-center sm:gap-x-8 lg:justify-start"
              >
                {heroIndia.chips.slice(2).map((chip, i) => (
                  <li
                    key={chip}
                    className="flex items-center gap-2 text-[14px] font-medium text-ink"
                  >
                    <span className="text-accentink">
                      <LineIcon
                        name={TILE_ICONS[i + 2]}
                        className="h-[18px] w-[18px]"
                      />
                    </span>
                    {chip}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </div>

      {/* ---------------- TRUST: a looping ticker under the hero (user, 16 Oct: "loop scroll, small size font with
          icons"). Two identical runs slide left forever, so the loop has no seam; it pauses on hover and stands
          still for reduced motion. Screen readers get the plain list. ---------------- */}
      <section
        aria-label="Why families choose Yodaara"
        className="rv-ticker relative mt-2 overflow-hidden py-5 [mask-image:linear-gradient(90deg,transparent,#000_7%,#000_93%,transparent)] lg:mt-3 lg:py-6"
      >
        <ul className="sr-only">
          {trustIndia.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <div aria-hidden className="rv-marquee">
          {[0, 1].map((run) => (
            <div key={run} className="flex shrink-0 items-center">
              {[...trustIndia, ...trustIndia].map((item, i) => (
                <span
                  key={`${run}-${i}`}
                  className="flex items-center gap-2.5 whitespace-nowrap pl-6 text-[14px] font-medium text-ink lg:pl-9 lg:text-[15px]"
                >
                  <MaterialIcon
                    name={TRUST_ICONS[i % TRUST_ICONS.length]}
                    className="h-[18px] w-[18px] text-accentink"
                  />
                  {item}
                  <span className="ml-6 h-1 w-1 rounded-full bg-ink/25 lg:ml-9" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </section>

      {/* ---------------- WHAT YOU GET: the steps panel, light (user, 16 Oct: "remove the dark bg") ---------------- */}
      <section
        aria-labelledby="rv-get-h"
        className="rv-steps relative mx-2 overflow-hidden rounded-[28px] bg-cream text-ink lg:mx-5 lg:rounded-[40px]"
      >
        <div className="site-container grid gap-14 py-20 lg:grid-cols-2 lg:gap-16 lg:py-32">
          <div className="self-start lg:sticky lg:top-32">
            <h2 id="rv-get-h" data-rv-split className="t-h2">
              {bookingIndia.headline}
            </h2>
            <p
              data-rv-fade
              className="mt-6 max-w-[520px] text-[clamp(17px,1.25vw,19px)] leading-[1.55] text-ink-soft"
            >
              {bookingIndia.body}
            </p>
            <div data-rv-fade className="mt-8">
              <Link href="/yodaara/panel/" className="ybtn ybtn-primary">
                {bookingIndia.cta}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            {/* Joey's footer, upgrade line and membership link, under the button */}
            <div data-rv-fade className="mt-8 max-w-[520px] space-y-2 text-[15px] leading-[1.55] text-ink-soft">
              <p>{bookingIndia.footer}</p>
              <p>{bookingIndia.upgrade}</p>
              <p className="pt-2">
                <Link href={bookingIndia.link.href} className="inline-flex items-center gap-2 font-semibold text-ink underline underline-offset-4">
                  {bookingIndia.link.label}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </p>
            </div>
          </div>
          {/* the plain numbered list (user, 16 Oct: back to this first version, no cards) */}
          <ol className="space-y-16 lg:space-y-24 lg:pt-2">
            {bookingIndia.cards.map((card, i) => (
              <li key={card.title} className="rv-step">
                <p className="flex items-center gap-3 text-[15px] text-ink-soft">
                  <span className="h-2.5 w-2.5 rounded-full bg-accentink" />
                  {String(i + 1).padStart(2, "0")}
                </p>
                <h3 className="mt-4 text-[clamp(24px,2.2vw,32px)] font-medium leading-[1.2] tracking-[-0.02em] text-ink">
                  {card.title}
                </h3>
                {"blocks" in card && card.blocks ? (
                  <div className="mt-5 space-y-6">
                    {card.blocks.map((block) => (
                      <div key={block.heading}>
                        <p className="text-[17px] font-semibold leading-[1.4] text-ink">
                          {block.heading}
                        </p>
                        {"points" in block && block.points && (
                          <ul className="mt-3 space-y-2.5">
                            {/* names only (user, 16 Oct: "still lot of matter"): "Daily care plan: what to take…" shows
                                "Daily care plan", like the panel's short points; the full lines stay in content.ts */}
                            {block.points.map((point) => (
                              <li key={point} className="text-[16px] leading-[1.55] text-ink-soft">
                                {point.split(": ")[0]}
                              </li>
                            ))}
                          </ul>
                        )}
                        {"text" in block && block.text && (
                          <p className="mt-2 text-[16px] leading-[1.55] text-ink-soft">{block.text}</p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <ul className="mt-5 space-y-2.5">
                    {card.points.map((point) => (
                      <li key={point} className="text-[16px] leading-[1.55] text-ink-soft">
                        {point}
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------------- BODY SYSTEMS: the pinned list over one image per system ---------------- */}
      {/* the pin holds this margin-free wrapper; the panel's inset is its padding, so it keeps both side margins while pinned */}
      <div className="rv-systems-pin mt-6 px-2 lg:mt-3 lg:p-5">
        <SystemsPanel setterRef={setSystem} />
      </div>

      {/* ---------------- START WHERE YOU ARE: full-image cards in a row ---------------- */}
      <section aria-labelledby="rv-ways-h" className="rv-ways py-24 lg:py-36">
        <div className="site-container">
          <h2 id="rv-ways-h" data-rv-split className="t-h2">
            {waysIndia.headline}
          </h2>
          {/* one shared row structure for the three cards (user, 16 Oct: "same X and Y axes"): every card is a subgrid
              over the list's five rows (image space · title · text · price · button), so titles, copy, prices and buttons
              line up whatever their length. A row scroller on phones, tablets and small laptops, three columns from 1280px
              (at 1024 three columns squeeze the button labels onto two lines). The row bleeds to the screen edge and snaps
              on the page gutter (scroll-padding), so the first card starts in line with the heading. */}
          <ul className="-mx-[var(--site-gutter)] mt-14 grid snap-x snap-mandatory scroll-px-[var(--site-gutter)] auto-cols-[88%] grid-flow-col grid-rows-[repeat(5,auto)] gap-x-4 gap-y-0 overflow-x-auto px-[var(--site-gutter)] pb-2 [scrollbar-width:none] sm:auto-cols-[60%] lg:mt-20 lg:auto-cols-[42%] lg:gap-x-6 xl:mx-0 xl:grid-flow-row xl:grid-cols-3 xl:overflow-visible xl:px-0">
            {waysIndia.cards.map((card, i) => {
              const dark = "recommended" in card && card.recommended;
              const art = WAY_ART[i];
              const btn = `ybtn w-full ${dark ? "ybtn-light rv-btn-rainbow" : "ybtn-primary"}`;
              return (
                <li
                  key={card.title}
                  data-rv-fade
                  className="row-span-5 grid snap-start grid-rows-subgrid"
                >
                  <article
                    className={`group relative row-span-5 grid grid-rows-subgrid overflow-hidden rounded-[24px] px-5 pb-5 sm:px-6 sm:pb-6 lg:px-8 lg:pb-8 ${dark ? "text-cream" : "text-ink"}`}
                    style={{ backgroundColor: art.bg }}
                  >
                    {/* the image keeps its 3:4 box at the top, objects in its upper half; it is left clear (no wash) */}
                    <div className="absolute inset-x-0 top-0 aspect-[3/4] overflow-hidden">
                      <Image
                        src={art.src}
                        alt=""
                        fill
                        sizes="(min-width: 1280px) 32vw, (min-width: 1024px) 42vw, 88vw"
                        className="object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(.22,.7,.3,1)] group-hover:scale-[1.03]"
                      />
                    </div>
                    {/* a soft wash of the card's colour behind the copy only */}
                    <div
                      aria-hidden
                      className="pointer-events-none absolute inset-x-0 bottom-0 top-[44%]"
                      style={{ backgroundImage: veil(art.bg, 0.62) }}
                    />
                    {dark && (
                      <p className="absolute left-6 top-6 inline-flex h-7 items-center rounded-full border border-cream/40 px-3 text-[12px] lg:left-8 lg:top-8">
                        Recommended
                      </p>
                    )}
                    {/* row 1: room for the image's objects, as tall as the card is wide */}
                    <div aria-hidden className="aspect-square" />
                    {/* row 2 */}
                    <h3 className="relative text-[clamp(22px,1.8vw,26px)] font-medium leading-[1.2] tracking-[-0.02em]">
                      {card.title}
                    </h3>
                    {/* row 3 */}
                    <p
                      className={`relative mt-3 text-[15px] leading-[1.6] ${dark ? "text-cream/80" : "text-ink-soft"}`}
                    >
                      {card.text}
                    </p>
                    {/* row 4: the price, in the same place on every card (empty where a card has none) */}
                    <div className="relative mt-5 flex min-h-8 flex-wrap items-center gap-2">
                      {"price" in card && card.price && (
                        <>
                          <span className="inline-flex h-8 items-center rounded-full bg-paper px-3 text-[14px] font-semibold text-ink">
                            {card.price}
                          </span>
                          {"was" in card && card.was && (
                            <span className="text-[13px] text-ink-soft line-through">
                              {card.was}
                            </span>
                          )}
                        </>
                      )}
                    </div>
                    {/* row 5: one button size on every card */}
                    <div className="relative self-end pt-5">
                      {"book" in card && card.book ? (
                        <BookLink item={card.book} className={btn}>
                          {card.cta}
                          <ArrowRight className="h-4 w-4" />
                        </BookLink>
                      ) : (
                        <Link href={card.href} className={btn}>
                          {card.cta}
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                      )}
                    </div>
                  </article>
                </li>
              );
            })}
          </ul>
          <p data-rv-fade className="mt-8 text-[15px] text-ink-soft">
            {waysIndia.callback[0]}{" "}
            <CallbackButton className="font-semibold text-accentink underline underline-offset-4">
              {waysIndia.callback[1]}
            </CallbackButton>{" "}
            {waysIndia.callback[2]}
          </p>
        </div>
      </section>

      {/* ---------------- FRAT · MY HEALTH · FOUNDER: the stacked photo cards ---------------- */}
      <section
        aria-label="FRAT, My Health and our story"
        className="rv-stack pb-6"
      >
        {/* FRAT (16 Oct: a still life in the body-systems style instead of the family photo) */}
        <article
          aria-labelledby="rv-frat-h"
          className="rv-card relative mx-2 mb-6 lg:sticky lg:top-[88px] lg:mx-5 lg:rounded-[40px] lg:bg-paper"
        >
          <div
            className="rv-card-inner relative overflow-hidden rounded-[28px] text-ink lg:min-h-[calc(100svh-112px)] lg:rounded-[40px]"
            style={{ backgroundColor: CARD_ART.frat.bg }}
          >
            <div className="rv-card-art relative aspect-[4/3] lg:absolute lg:inset-0 lg:aspect-auto">
              <Image
                src={CARD_ART.frat.src}
                alt=""
                fill
                sizes="100vw"
                className="object-cover object-[68%_20%] lg:object-center"
              />
              <div
                aria-hidden
                className="absolute inset-0 hidden lg:block"
                style={{ backgroundImage: veil(CARD_ART.frat.bg) }}
              />
            </div>
            <div className="relative grid gap-8 p-6 sm:p-8 lg:min-h-[calc(100svh-112px)] lg:grid-cols-[1.1fr_1fr] lg:items-end lg:gap-14 lg:p-14">
              <div>
                <h2 id="rv-frat-h" data-rv-split className="t-h2">
                  {fratIndia.headline}
                </h2>
                <p
                  data-rv-fade
                  className="mt-5 max-w-[560px] text-[16px] leading-[1.6] text-ink-soft"
                >
                  {fratIndia.body}
                </p>
                <p
                  data-rv-fade
                  className="mt-6 max-w-[560px] text-[14px] leading-[1.55] text-ink-soft"
                >
                  {fratIndia.pregnancy}{" "}
                  <Link
                    href="/yodaara/frat"
                    className="font-semibold text-ink underline underline-offset-4"
                  >
                    {fratIndia.pregnancyLink}
                  </Link>
                </p>
              </div>
              <div>
                <ul className="grid grid-cols-2 gap-6 border-t border-ink/15 pt-6">
                  {fratIndia.stats.map((s) => (
                    <li key={s.value} data-rv-fade>
                      <p className="text-[clamp(40px,4vw,60px)] font-semibold leading-none tracking-[-0.04em] text-accentink">
                        {s.value}
                      </p>
                      <p className="mt-3 text-[14px] leading-[1.55] text-ink-soft">
                        {s.text}
                      </p>
                    </li>
                  ))}
                </ul>
                <div
                  data-rv-fade
                  className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4"
                >
                  <p>
                    <span className="block text-[13px] text-ink-soft">
                      {fratIndia.priceLabel}
                    </span>
                    <span className="text-[28px] font-semibold">
                      {fratIndia.price}
                    </span>{" "}
                    <span className="text-[14px] text-ink-soft line-through">
                      {fratIndia.was}
                    </span>
                  </p>
                  <BookLink item="frat" className="ybtn ybtn-primary">
                    {fratIndia.primary}
                    <ArrowRight className="h-4 w-4" />
                  </BookLink>
                  <Link
                    href="/yodaara/panel#cat-1"
                    className="text-[15px] font-semibold text-ink underline underline-offset-4"
                  >
                    {fratIndia.secondary}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </article>

        {/* My Health (16 Oct: a still life in the body-systems style instead of the family photo) */}
        <article
          aria-labelledby="rv-mh-h"
          className="rv-card relative mx-2 mb-6 lg:sticky lg:top-[88px] lg:mx-5 lg:rounded-[40px] lg:bg-paper"
        >
          <div
            className="rv-card-inner relative overflow-hidden rounded-[28px] text-ink lg:min-h-[calc(100svh-112px)] lg:rounded-[40px]"
            style={{ backgroundColor: CARD_ART.myHealth.bg }}
          >
            <div className="rv-card-art relative aspect-[4/3] lg:absolute lg:inset-0 lg:aspect-auto">
              <Image
                src={CARD_ART.myHealth.src}
                alt=""
                fill
                sizes="100vw"
                className="object-cover object-[82%_30%] lg:object-center"
              />
              <div
                aria-hidden
                className="absolute inset-0 hidden lg:block"
                style={{ backgroundImage: veil(CARD_ART.myHealth.bg) }}
              />
            </div>
            <div className="relative grid gap-8 p-6 sm:p-8 lg:min-h-[calc(100svh-112px)] lg:grid-cols-[1.1fr_1fr] lg:items-end lg:gap-14 lg:p-14">
              <div>
                <h2 id="rv-mh-h" data-rv-split className="t-h2">
                  {myHealthIndia.headline}
                </h2>
                <p
                  data-rv-fade
                  className="mt-5 max-w-[560px] text-[16px] leading-[1.6] text-ink-soft"
                >
                  {myHealthIndia.body}
                </p>
              </div>
              <div>
                <ol className="border-t border-ink/15">
                  {myHealthIndia.points.map((point, i) => (
                    <li
                      key={point}
                      data-rv-fade
                      className="flex items-baseline gap-4 border-b border-ink/10 py-4 text-[16px] text-ink"
                    >
                      <span className="text-[13px] tabular-nums text-accentink">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      {point}
                    </li>
                  ))}
                </ol>
                {/* no button on this card (user, 16 Oct): it now describes the Yodaara portal, which has no page of its own here */}
              </div>
            </div>
          </div>
        </article>

        {/* Founder */}
        <article
          aria-labelledby="rv-founder-h"
          className="rv-card relative mx-2 lg:sticky lg:top-[88px] lg:mx-5 lg:rounded-[40px] lg:bg-paper"
        >
          <VideoDialog
            videoId={founderIndia.videoId}
            title={founderIndia.videoTitle}
            trigger={(open) => (
              <div className="rv-card-inner group/founder relative overflow-hidden rounded-[28px] bg-[#2b2118] text-cream lg:min-h-[calc(100svh-112px)] lg:rounded-[40px]">
                {/* the frame is a still from the video itself (49.8 s, lips closed, no subtitle), so the photo opens it too.
                    From 1024 it is a split: the copy on the dark left, the photo on the right fading into it, because a real
                    room photo has no empty side for the quote; any overlay layout put the quote over him at 1024–1440 */}
                <div
                  aria-hidden
                  onClick={open}
                  className="relative aspect-[4/3] cursor-pointer overflow-hidden lg:absolute lg:inset-y-0 lg:right-0 lg:aspect-auto lg:w-[60%]"
                >
                  <Image
                    src="/yodaara/images/founder-video-frame.jpg"
                    alt=""
                    fill
                    sizes="100vw"
                    className="object-cover object-[50%_22%] lg:object-[52%_20%] transition-transform duration-[1.4s] ease-[cubic-bezier(.2,.7,.2,1)] group-hover/founder:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-[linear-gradient(0deg,#2b2118_0%,rgba(43,33,24,.55)_30%,rgba(43,33,24,0)_62%)] lg:bg-[linear-gradient(90deg,#2b2118_0%,rgba(43,33,24,.6)_16%,rgba(43,33,24,0)_42%),linear-gradient(0deg,rgba(43,33,24,.5)_0%,rgba(43,33,24,0)_30%)]" />
                </div>
                <div className="relative grid gap-8 p-6 sm:p-8 lg:pointer-events-none lg:min-h-[calc(100svh-112px)] lg:w-[46%] lg:content-end lg:gap-10 lg:p-14">
                  <div className="lg:pointer-events-auto">
                    <h2 id="rv-founder-h" data-rv-split className="t-h2 !text-cream">
                      {founderIndia.headline}
                    </h2>
                  </div>
                  <figure data-rv-fade className="lg:pointer-events-auto">
                    <blockquote className="text-[clamp(16px,1.3vw,19px)] font-medium leading-[1.6] text-cream">
                      &ldquo;{founderIndia.quote}&rdquo;
                    </blockquote>
                    <figcaption className="mt-5 text-[14px] text-cream/75">
                      <span className="font-semibold text-cream">
                        {founderIndia.name}
                      </span>
                      , {founderIndia.role}
                    </figcaption>
                    <button
                      type="button"
                      onClick={open}
                      className="ybtn ybtn-light mt-8 whitespace-nowrap"
                    >
                      <MaterialIcon name="play_arrow" className="h-4 w-4" />
                      {founderIndia.video}
                    </button>
                  </figure>
                </div>
              </div>
            )}
          />
        </article>
      </section>

      {/* ---------------- SIGNS: yesterday's design (user, 16 Oct: "how you had it before the theme change") ----------------
          a cream panel, the headline, line and button on the left, the six signs as an icon list with hairline rows on the
          right; one column below 900px */}
      <section
        aria-labelledby="rv-signs-h"
        className="rv-signs mx-2 rounded-[28px] bg-cream py-16 sm:py-20 lg:mx-5 lg:rounded-[40px] xl:py-28"
      >
        <div className="site-container grid items-start gap-7 min-[900px]:grid-cols-2 min-[900px]:gap-8 xl:gap-16">
          <div data-rv-fade>
            <h2 id="rv-signs-h" data-rv-split className="t-h2 max-w-[590px]">
              {signsIndia.headline}
            </h2>
            <p className="mb-8 mt-6 max-w-[460px] text-[17px] leading-[1.65] text-ink-soft">{signsIndia.reassurance}</p>
            <BookLink item="screening" className="ybtn ybtn-primary max-sm:w-full">
              {signsIndia.cta}
              <ArrowRight className="h-4 w-4" />
            </BookLink>
          </div>
          <ul data-rv-fade>
            {signsIndia.signs.map((sign, i) => (
              <li
                key={sign}
                className="flex items-center gap-5 border-b border-line py-[22px] text-[17px] font-medium text-ink first:pt-0 min-[900px]:text-[18px]"
              >
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-[14px] bg-paper">
                  <MaterialIcon name={SIGN_ICONS[i]} gradientId={`rv-sign-${i}`} className="h-7 w-7" />
                </span>
                {sign}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------------- FAQ: title left, round + rows right ---------------- */}
      <section
        id="faqs"
        aria-labelledby="rv-faq-h"
        className="rv-faq py-24 lg:py-32"
      >
        <div className="site-container grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <h2 id="rv-faq-h" data-rv-split className="t-h2 lg:max-w-[420px]">
            Frequently asked questions
          </h2>
          <div>
            <ul className="border-t border-line">
              {YODAARA_FAQS.map((f, i) => {
                const open = openFaq === i;
                return (
                  <li key={f.q} className="border-b border-line">
                    <button
                      type="button"
                      aria-expanded={open}
                      onClick={() => setOpenFaq(open ? null : i)}
                      className="flex w-full items-center justify-between gap-6 py-5 text-left text-[17px] font-medium leading-[1.45] text-ink"
                    >
                      {f.q}
                      <span
                        className={`grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#2b2118] text-cream transition-transform duration-300 ${open ? "rotate-45" : ""}`}
                      >
                        <svg
                          viewBox="0 0 24 24"
                          className="h-4 w-4"
                          aria-hidden
                        >
                          <path
                            d="M12 5v14M5 12h14"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                          />
                        </svg>
                      </span>
                    </button>
                    <div
                      className={`grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(.22,.7,.3,1)] ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
                    >
                      <p className="overflow-hidden pr-12 text-[16px] leading-[1.6] text-ink-soft">
                        <span className="block pb-6">{f.a}</span>
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
            <Link
              href="/faqs#yodaara"
              className="yd-text-link mt-8 inline-flex"
            >
              More frequently asked questions <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ---------------- CLOSING: centred headline over soft waves ---------------- */}
      <section
        aria-labelledby="rv-close-h"
        className="rv-closing relative overflow-hidden pb-36 pt-24 text-center lg:pb-48 lg:pt-32"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[60%]"
        >
          <div className="absolute -bottom-24 left-[-10%] h-[340px] w-[60%] rounded-[50%] bg-peach blur-[70px]" />
          <div className="absolute -bottom-20 right-[-8%] h-[300px] w-[55%] rounded-[50%] bg-cream-deep blur-[70px]" />
          <div className="absolute -bottom-36 left-[25%] h-[280px] w-[50%] rounded-[50%] bg-apricot blur-[60px]" />
        </div>
        <div className="site-container relative">
          <h2
            id="rv-close-h"
            data-rv-split
            className="t-h2 mx-auto max-w-[760px]"
          >
            {closingIndia.headline}
          </h2>
          <p
            data-rv-fade
            className="mx-auto mt-5 max-w-[540px] text-[clamp(17px,1.25vw,19px)] leading-[1.55] text-ink-soft"
          >
            {closingIndia.body}
          </p>
          <div
            data-rv-fade
            className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row"
          >
            <Link href="/yodaara/panel/" className="ybtn ybtn-primary">
              {closingIndia.primary}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <CallbackButton className="ybtn ybtn-ghost">
              {closingIndia.secondary}
            </CallbackButton>
          </div>
        </div>
      </section>

    </div>
  );
}
