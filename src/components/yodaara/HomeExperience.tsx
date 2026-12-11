"use client";

import { HomeFaq } from "@/components/marketing/HomeFaq";
import { ArrowRight } from "@/components/marketing/ui";
import { Label } from "@/components/marketing/Shared";
import { YODAARA_FAQS, YODAARA_FAQS_US, YODAARA_FAQS_ON_PAGE } from "@/lib/faq-data";
import { closing, panelHero } from "@/lib/yodaara/content";
import { useRegion } from "@/context/region.context";
import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import BookLink from "./BookLink";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Draggable } from "gsap/Draggable";
import { InertiaPlugin } from "gsap/InertiaPlugin";
import { SplitText } from "gsap/SplitText";
import WhyEarlyStory from "./WhyEarlyStory";
import IndiaHero, { type HeroIndia } from "./IndiaHero";
import TrustStrip from "./TrustStrip";
import BookingIncludes, { type BookingIncludesContent } from "./BookingIncludes";
import IndiaBookingFloat from "./IndiaBookingFloat";
import BodySystems, { type SystemsContent } from "./BodySystems";
import ThreeWays, { type WaysContent } from "./ThreeWays";
import FratSpotlight, { type FratContent } from "./FratSpotlight";
import MyHealthSection, { type MyHealthContent } from "./MyHealthSection";
import FounderStory, { type FounderContent } from "./FounderStory";
import SignsSection, { type SignsContent } from "./SignsSection";
import FinalCta, { type ClosingContent } from "./FinalCta";
import IndiaRedesignHome from "./IndiaRedesignHome";

gsap.registerPlugin(ScrollTrigger, Draggable, InertiaPlugin, SplitText);

type Content = {
  hero: { headline: string; subline: string; primary: string; secondary: string };
  heroIndia: HeroIndia;
  trustIndia: string[];
  bookingIndia: BookingIncludesContent;
  systemsIndia: SystemsContent;
  waysIndia: WaysContent;
  fratIndia: FratContent;
  myHealthIndia: MyHealthContent;
  founderIndia: FounderContent;
  signsIndia: SignsContent;
  closingIndia: ClosingContent;
  whyEarly: {
    headline: string;
    body: string;
    body2: string;
    steps: { title: string; body: string }[];
  };
  fratIntro: { eyebrow: string; headline: string; body: string; note: string; cta: string };
  panelIntro: { headline: string; body: string; cta: string };
  panelCategories: {
    name: string;
    description: string;
    count: number;
    tests: { name: string; detail: string }[];
  }[];
};


export default function HomeExperience({
  hero,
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
  whyEarly,
  fratIntro,
  panelIntro,
  panelCategories,
}: Content) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  /* the booking card quotes the same price the panel page and the checkout show, so the
     number does not change between the card and the pages its buttons lead to */
  const panelPrice = panelHero.price;
  /* the membership strip after the panel (brief 2026-09-23, "no membership mention anywhere on the
     page"): the region's own plan-sheet benefits, in Yodaara's words */
  const { country } = useRegion();
  const membershipCopy =
    country === "USA"
      ? "Mr Yoda members save 10% on the Autism Decoder Panel and get MyHealth access for the whole family."
      : "Mr Yoda members save 10% on the Autism Decoder Panel, with a genetic counsellor consultation included.";
  const testCount = panelCategories.reduce((n, c) => n + c.count, 0);
  /* India runs Joey's booking-first page (India brief, 2026-10-12); USA keeps the original Yodaara copy */
  const india = country === "India";

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    ScrollTrigger.config({ ignoreMobileResize: true });
    const mm = gsap.matchMedia(root);

    // Reduced motion: everything visible, nothing moves.
    mm.add("(prefers-reduced-motion: reduce)", () => {
      gsap.set(
        root.querySelectorAll(
          ".gs-fade, .gs-stagger > *, .gs-hero, .gs-faq-row"
        ),
        {
          clearProps: "all",
          opacity: 1,
        }
      );
    });

    const setupMotion = (mobile: boolean) => {
      // hero load-in
      gsap
        .timeline({ defaults: { ease: "power3.out" } })
        .fromTo(
          root.querySelector(".gs-hero-img"),
          { scale: mobile ? 1.055 : 1.14 },
          {
            scale: 1,
            duration: mobile ? 1 : 1.6,
            ease: "power2.out",
          },
          0
        )
        .fromTo(
          root.querySelectorAll(".gs-hero"),
          // opacity (not autoAlpha): visibility:hidden would drop the content
          // from the accessibility tree and tab order until the tween runs.
          { y: mobile ? 28 : 56, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: mobile ? 0.82 : 1.1,
            stagger: mobile ? 0.1 : 0.14,
          },
          mobile ? 0.12 : 0.25
        );

      // fade-up singles
      // India (15 Oct, "smoother scroll reveals"): what enters the view together rises together, in reading
      // order, as one gentle wave (opacity 0 → 1, 24px lift), instead of each line on its own trigger.
      if (india) {
        const fades = gsap.utils.toArray<HTMLElement>(root.querySelectorAll(".gs-fade"));
        gsap.set(fades, { opacity: 0, y: 24 });
        ScrollTrigger.batch(fades, {
          start: "top 88%",
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, { opacity: 1, y: 0, duration: 0.85, ease: "power2.out", stagger: 0.08, overwrite: true }),
        });
        // section headings rise line by line from behind a mask (after roveia.com, 15 Oct); the text, its size and
        // wrapping are unchanged, SplitText only wraps the lines and re-splits on resize
        // (the shared FAQ heading keeps its own word reveal, so headings already split into [data-w] words are left alone)
        root.querySelectorAll<HTMLElement>("section:not(.gs-hero-section) h2").forEach((h2) => {
          if (h2.querySelector("[data-w]")) return;
          SplitText.create(h2, {
            type: "lines",
            mask: "lines",
            autoSplit: true,
            onSplit: (self) =>
              gsap.from(self.lines, {
                yPercent: 105,
                duration: 1.05,
                ease: "power4.out",
                stagger: 0.09,
                scrollTrigger: { trigger: h2, start: "top 90%", once: true },
              }),
          });
        });
      } else gsap.utils
        .toArray<HTMLElement>(root.querySelectorAll(".gs-fade"))
        .forEach((el) => {
          gsap.fromTo(
            el,
            {
              y: india ? 18 : mobile ? 22 : 48,
              opacity: india ? 0.15 : mobile ? 0.68 : 0,
            },
            {
              y: 0,
              opacity: 1,
              duration: india ? 0.6 : mobile ? 0.72 : 1.05,
              ease: "power3.out",
              scrollTrigger: {
                trigger: el,
                start: india ? "top 94%" : mobile ? "top 90%" : "top 82%",
                once: india || mobile,
              },
            }
          );
        });

      // staggered groups (cards)
      gsap.utils
        .toArray<HTMLElement>(root.querySelectorAll(".gs-stagger"))
        .forEach((group) => {
          gsap.fromTo(
            group.children,
            {
              y: mobile ? 26 : 64,
              opacity: mobile ? 0.72 : 0,
            },
            {
              y: 0,
              opacity: 1,
              duration: mobile ? 0.75 : 1,
              ease: "power3.out",
              stagger: mobile ? 0.06 : 0.09,
              scrollTrigger: {
                trigger: group,
                start: mobile ? "top 90%" : "top 80%",
                once: india || mobile,
              },
            }
          );
        });

      // Scrubbed parallax is reserved for larger screens. On touch devices,
      // native scrolling stays light and predictable.
      if (!mobile) {
        gsap.utils
          .toArray<HTMLElement>(root.querySelectorAll("[data-parallax]"))
          .forEach((el) => {
            const amount = Number(el.dataset.parallax || 10);
            gsap.fromTo(
              el,
              { yPercent: -amount },
              {
                yPercent: amount,
                ease: "none",
                scrollTrigger: {
                  trigger: el.closest("section") || el,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: true,
                },
              }
            );
          });
      }

      // hero parallax exit: image drifts up + copy fades as the next section covers it
      const heroSection = root.querySelector(".gs-hero-section");
      if (heroSection) {
        gsap.to(root.querySelector(".gs-hero-frame"), {
          yPercent: mobile ? -4 : -10,
          ease: "none",
          scrollTrigger: { trigger: heroSection, start: "top top", end: "+=100%", scrub: true },
        });
        gsap.to(root.querySelector(".gs-hero-copy"), {
          yPercent: mobile ? -5 : -14,
          autoAlpha: mobile ? 0.76 : 0.25,
          ease: "none",
          scrollTrigger: { trigger: heroSection, start: "top top", end: "+=85%", scrub: true },
        });
      }

      // Large editorial image windows reveal through a tightening mask while
      // their media settles into place.
      gsap.utils
        .toArray<HTMLElement>(root.querySelectorAll(".gs-mask-reveal"))
        .forEach((frame) => {
          const media = frame.querySelector<HTMLElement>(".gs-mask-media");
          const radius = frame.classList.contains("gs-mask-square")
            ? "0rem"
            : mobile
              ? "2rem"
              : "3rem";
          gsap.fromTo(
            frame,
            {
              clipPath: mobile
                ? `inset(3% 3% 3% 3% round ${radius})`
                : `inset(9% 10% 9% 10% round ${radius})`,
            },
            {
              clipPath: `inset(0% 0% 0% 0% round ${radius})`,
              duration: mobile ? 0.9 : undefined,
              ease: mobile ? "power3.out" : "none",
              scrollTrigger: {
                trigger: frame,
                start: mobile ? "top 92%" : "top 88%",
                end: mobile ? undefined : "top 38%",
                scrub: mobile ? false : 0.8,
                once: india || mobile,
              },
            }
          );
          if (media) {
            gsap.fromTo(
              media,
              { scale: mobile ? 1.055 : 1.14 },
              {
                scale: 1,
                duration: mobile ? 1 : undefined,
                ease: mobile ? "power2.out" : "none",
                scrollTrigger: {
                  trigger: frame,
                  start: mobile ? "top 92%" : "top 88%",
                  end: mobile ? undefined : "bottom 30%",
                  scrub: mobile ? false : 0.8,
                  once: india || mobile,
                },
              }
            );
          }
        });

      if (mobile) {
        const faqRows = root.querySelectorAll(".gs-faq-row");
        if (faqRows.length) {
          gsap.fromTo(
            faqRows,
            { y: 12, autoAlpha: 0.76 },
            {
              y: 0,
              autoAlpha: 1,
              duration: 0.62,
              stagger: 0.055,
              ease: "power2.out",
              scrollTrigger: {
                trigger: faqRows[0],
                start: "top 90%",
                once: true,
              },
            }
          );
        }

      }

    };

    mm.add(
      "(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
      () => setupMotion(true)
    );
    mm.add(
      "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
      () => setupMotion(false)
    );

    // A slight 3D orientation on hover for the panel cards: each card leans a few degrees
    // toward the pointer and lifts, then eases back when the pointer leaves. Mouse devices
    // on the pinned rail only; the touch rail keeps its CSS scale/opacity states.
    mm.add(
      "(min-width: 1024px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
      () => {
        const cards = Array.from(root.querySelectorAll<HTMLElement>(".yd-marquee-card"));
        const cleanups: (() => void)[] = [];
        cards.forEach((card) => {
          gsap.set(card, { transformPerspective: 1100, transformOrigin: "50% 50%", boxShadow: "0 0 0 0 rgba(43, 33, 24, 0)" });
          const rotX = gsap.quickTo(card, "rotationX", { duration: 0.6, ease: "power3.out" });
          const rotY = gsap.quickTo(card, "rotationY", { duration: 0.6, ease: "power3.out" });
          const move = (e: PointerEvent) => {
            const r = card.getBoundingClientRect();
            const px = (e.clientX - r.left) / r.width - 0.5;
            const py = (e.clientY - r.top) / r.height - 0.5;
            rotY(px * 7);
            rotX(-py * 5);
          };
          const enter = () => {
            gsap.to(card, { scale: 1.012, boxShadow: "0 22px 44px -28px rgba(43, 33, 24, 0.38)", duration: 0.5, ease: "power3.out", overwrite: "auto" });
          };
          const leave = () => {
            rotX(0);
            rotY(0);
            gsap.to(card, { scale: 1, boxShadow: "0 0 0 0 rgba(43, 33, 24, 0)", duration: 0.8, ease: "power3.out", overwrite: "auto" });
          };
          card.addEventListener("pointerenter", enter);
          card.addEventListener("pointermove", move);
          card.addEventListener("pointerleave", leave);
          cleanups.push(() => {
            card.removeEventListener("pointerenter", enter);
            card.removeEventListener("pointermove", move);
            card.removeEventListener("pointerleave", leave);
          });
        });
        return () => cleanups.forEach((fn) => fn());
      }
    );

    // The category column: a ticker drifts the doubled list upward at a slow, steady pace
    // and wraps it seamlessly at the set boundary. Dragging (mouse, pen, or touch on wide
    // screens) takes over through a proxy element, glides with inertia, and the drift
    // resumes afterwards. Hovering or focusing pauses; it only runs while on screen.
    // Reduced motion leaves the column static and scrollable.
    const marquee = root.querySelector<HTMLElement>(".yd-marquee");
    const marqueeTrack = root.querySelector<HTMLElement>(".yd-marquee-track");
    const marqueePrev = root.querySelector<HTMLButtonElement>(".yd-marquee-prev");
    const marqueeNext = root.querySelector<HTMLButtonElement>(".yd-marquee-next");
    let marqueeCleanup: (() => void) | undefined;
    const cardStep = () => {
      const first = marqueeTrack?.children[0] as HTMLElement | undefined;
      const gap = marqueeTrack ? parseFloat(getComputedStyle(marqueeTrack).rowGap) || 0 : 0;
      return first ? first.offsetHeight + gap : 0;
    };
    if (marquee && marqueeTrack && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // static column: the arrows scroll it by one card
      const up = () => marquee.scrollBy({ top: -cardStep(), behavior: "auto" });
      const down = () => marquee.scrollBy({ top: cardStep(), behavior: "auto" });
      marqueePrev?.addEventListener("click", up);
      marqueeNext?.addEventListener("click", down);
      marqueeCleanup = () => {
        marqueePrev?.removeEventListener("click", up);
        marqueeNext?.removeEventListener("click", down);
      };
    }
    if (marquee && marqueeTrack && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const SPEED = 26; // px per second
      let half = 1;
      let wrap = gsap.utils.wrap(-1, 0);
      let y = 0;
      let hovered = false;
      let onScreen = false;
      let dragging = false;
      const place = () => gsap.set(marqueeTrack, { y });
      const measure = () => {
        const cards = marqueeTrack.children;
        const first = cards[0] as HTMLElement | undefined;
        const clone = cards[cards.length / 2] as HTMLElement | undefined;
        half = clone && first ? clone.offsetTop - first.offsetTop : marqueeTrack.scrollHeight / 2 || 1;
        wrap = gsap.utils.wrap(-half, 0);
        y = wrap(y);
        place();
      };
      const proxy = document.createElement("div");
      let lastProxyY = 0;
      const follow = () => {
        const dy = drag.y - lastProxyY;
        lastProxyY = drag.y;
        y = wrap(y + dy);
        place();
      };
      const drag: Draggable = Draggable.create(proxy, {
        type: "y",
        trigger: marquee,
        inertia: true,
        allowNativeTouchScrolling: window.matchMedia("(pointer: coarse)").matches,
        cursor: "grab",
        activeCursor: "grabbing",
        onPress() {
          dragging = true;
          lastProxyY = drag.y;
        },
        onDrag: follow,
        onThrowUpdate: follow,
        onRelease() {
          if (!drag.isThrowing) dragging = false;
        },
        onThrowComplete() {
          dragging = false;
        },
      })[0];
      let stepping = false;
      /* the arrows move the column by one card, eased, and hand back to the drift */
      const stepBy = (direction: 1 | -1) => {
        if (stepping) return;
        stepping = true;
        const from = { v: y };
        gsap.to(from, {
          v: y - direction * cardStep(),
          duration: 0.7,
          ease: "power3.inOut",
          onUpdate: () => {
            y = wrap(from.v);
            place();
          },
          onComplete: () => {
            stepping = false;
          },
        });
      };
      const onPrev = () => stepBy(-1);
      const onNext = () => stepBy(1);
      marqueePrev?.addEventListener("click", onPrev);
      marqueeNext?.addEventListener("click", onNext);
      const tick = (_time: number, deltaTime: number) => {
        if (dragging || stepping || hovered || !onScreen || drag.isThrowing) return;
        y = wrap(y - (SPEED * deltaTime) / 1000);
        place();
      };
      const pause = () => {
        hovered = true;
      };
      const resume = () => {
        hovered = false;
      };
      marquee.addEventListener("pointerenter", pause);
      marquee.addEventListener("pointerleave", resume);
      marquee.addEventListener("focusin", pause);
      marquee.addEventListener("focusout", resume);
      const io = new IntersectionObserver(([entry]) => {
        onScreen = entry.isIntersecting;
      }, { threshold: 0.15 });
      io.observe(marquee);
      measure();
      const ro = new ResizeObserver(() => measure());
      ro.observe(marqueeTrack);
      gsap.ticker.add(tick);
      marqueeCleanup = () => {
        gsap.ticker.remove(tick);
        marqueePrev?.removeEventListener("click", onPrev);
        marqueeNext?.removeEventListener("click", onNext);
        drag.kill();
        io.disconnect();
        ro.disconnect();
        marquee.removeEventListener("pointerenter", pause);
        marquee.removeEventListener("pointerleave", resume);
        marquee.removeEventListener("focusin", pause);
        marquee.removeEventListener("focusout", resume);
      };
    }

    const refresh = () => {
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    };
    // Accordion toggles change the page height below the fold; re-measure
    // trigger positions once the open/close transition has finished.
    let clickTimer: ReturnType<typeof setTimeout>;
    const onClick = () => {
      clearTimeout(clickTimer);
      clickTimer = setTimeout(refresh, 650);
    };
    window.addEventListener("load", refresh);
    root.addEventListener("click", onClick);
    let mounted = true;
    document.fonts.ready.then(() => {
      if (mounted) refresh();
    });
    return () => {
      mounted = false;
      marqueeCleanup?.();
      window.removeEventListener("load", refresh);
      root.removeEventListener("click", onClick);
      clearTimeout(clickTimer);
      mm.revert();
    };
    // India and USA render different heroes, so the motion is bound again when the region changes
  }, [india]);

  /* India runs the roveia.com-pattern home (user, 16 Oct: "pure 100% reference match"); the sections below stay for USA */
  /* both regions run the India redesign since 11 Nov 2026 (user); the USA's original layout below stays for rollback */
  if (india || country === "USA") return <IndiaRedesignHome />;

  return (
    <div ref={rootRef}>
      {/* ---------------- HERO ---------------- */}
      {india ? (
        <>
          <IndiaHero hero={heroIndia} />
          <TrustStrip items={trustIndia} />
          <BookingIncludes content={bookingIndia} />
        </>
      ) : (
      <section className="gs-hero-section relative flex min-h-svh flex-col justify-end overflow-hidden bg-ink">
        <div className="gs-hero-frame absolute inset-x-0 top-0 bottom-[-12%]">
          <Image
            src="/yodaara/images/hero-meadow.jpg"
            alt=""
            fill
            preload
            sizes="100vw"
            className="gs-hero-img object-cover object-[16%_center] sm:object-[center_bottom]"
          />
        </div>

        <div className="gs-hero-copy site-container relative pb-10 pt-28 sm:pb-14 sm:pt-36 lg:pb-20">
          <div className="relative">
            <div className="relative grid items-end gap-7 sm:gap-10 lg:grid-cols-[1.12fr_0.88fr] lg:gap-16">
              <h1 className="gs-hero max-w-[760px] t-h1 font-56 leading-[1.05] text-cream max-[600px]:font-40">
                {hero.headline}
              </h1>

              <div className="flex flex-col gap-6 sm:gap-7 lg:pb-2">
                <p className="gs-hero max-w-md t-lead text-cream/90">
                  {hero.subline}
                </p>
                {/* client feedback (2026-09-24): the CDC prevalence figure, a US number, so the USA region only */}
                {country === "USA" && (
                  <p data-yd-stat className="gs-hero -mt-2 max-w-md t-caption text-cream/75">
                    1 in 31 children in the US is on the autism spectrum (CDC).
                  </p>
                )}
                <div className="gs-hero flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center">
                  <BookLink item="screening" className="ybtn ybtn-primary">
                    {hero.primary}
                  </BookLink>
                  <Link
                    href="/yodaara/panel"
                    className="ybtn border border-cream/45 text-cream hover:border-cream hover:-translate-y-0.5 active:translate-y-0"
                  >
                    {hero.secondary}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      )}

      {/* ---------------- THE AUTISM DECODER PANEL ----------------
          India: the 8 body systems as a static grid (India brief item 4). USA keeps the one-screen
          section below: copy left, cards drifting upward on the right. */}
      {india ? (
        <BodySystems content={systemsIndia} />
      ) : (
      <section id="panel" className="relative overflow-hidden border-y border-line/80 bg-[#f6eee1] text-ink">
        <div className="site-edge grid min-h-svh items-stretch gap-10 lg:grid-cols-[0.92fr_1.08fr] lg:gap-16 xl:gap-20">
          {/* left: the pitch and the buttons, centred in the screen */}
          <div className="relative z-10 flex flex-col justify-center pt-[clamp(5.5rem,12svh,7.5rem)] lg:py-[clamp(5.5rem,12svh,7.5rem)]">
            {/* the DNA Decoder heading pattern: label, 56px heading, 18px muted intro */}
            <Label className="gs-fade">The Autism Decoder Panel</Label>
            <h2 className="gs-fade mt-[18px] max-w-[620px] t-h2">
              {panelIntro.headline}
            </h2>
            <p className="gs-fade mt-6 max-w-[620px] t-lead">
              {panelIntro.body}
            </p>
            <div className="gs-fade mt-8">
              <p className="t-price text-[32px]">{panelPrice}</p>
              <p className="mt-2 t-secondary">
                {testCount} tests across {panelCategories.length} categories. One sample.
              </p>
            </div>
            <div className="gs-fade mt-8 flex flex-wrap items-center gap-3">
              <BookLink item="panel" className="ybtn ybtn-primary">
                {closing.secondary}
              </BookLink>
              <Link href="/yodaara/panel" className="ybtn ybtn-ghost">
                {panelIntro.cta}
                <span aria-hidden>→</span>
              </Link>
            </div>
          </div>

          {/* right: the eight categories drifting slowly upward in an endless loop, cut at the window's
              edges. The list is rendered twice so the loop never jumps; the copy is hidden from
              assistive tech. Hovering or focusing pauses it. Reduced motion: a plain scrollable column. */}
          <div className="relative h-[60svh] lg:h-svh">
          <div
            role="region"
            aria-label="What the panel covers, category by category"
            className="yd-marquee relative h-full cursor-grab select-none overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,#000_16%,#000_86%,transparent)] lg:[mask-image:linear-gradient(to_bottom,transparent_4%,#000_22%,#000_86%,transparent)] active:cursor-grabbing motion-reduce:cursor-auto motion-reduce:overflow-y-auto motion-reduce:[mask-image:none]"
          >
            <div className="yd-marquee-track grid grid-cols-1 gap-4 px-1 will-change-transform">
              {[false, true].map((clone) =>
                panelCategories.map((cat, i) => (
                  <article
                    key={`${clone ? "clone-" : ""}${cat.name}`}
                    aria-hidden={clone || undefined}
                    className="yd-marquee-card group relative flex min-h-[168px] flex-col overflow-hidden rounded-[1.5rem] border border-line/60 bg-paper/90 p-6 text-ink sm:p-7"
                  >
                    {/* the category number, ghosted in the top right */}
                    <span aria-hidden className="pointer-events-none absolute right-6 top-5 font-display text-[3rem] leading-none tracking-[-0.06em] text-ink/[0.12] tabular-nums select-none sm:right-7 sm:top-6 sm:text-[3.5rem]">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    {/* the arrow rises into the bottom right when the card is hovered or focused, and opens this category on the panel page */}
                    <Link
                      href={`/yodaara/panel#cat-${i}`}
                      tabIndex={clone ? -1 : undefined}
                      aria-label={`${cat.name}: view the tests in this category`}
                      className="absolute bottom-5 right-5 grid h-11 w-11 translate-y-2 place-items-center rounded-[0.9rem] bg-orange text-cream opacity-0 shadow-[0_12px_26px_-14px_rgba(226,86,30,0.6)] transition-[opacity,transform] duration-300 group-hover:translate-y-0 group-hover:opacity-100 focus-visible:translate-y-0 focus-visible:opacity-100 focus-visible:outline-none sm:bottom-6 sm:right-6"
                    >
                      <ArrowRight className="h-[18px] w-[18px]" />
                    </Link>
                    {/* the title sits at the top, level with the number */}
                    <div className="pr-24">
                      <h3 className="t-title">{cat.name}</h3>
                      <p className="mt-2.5 max-w-[34rem] t-secondary">{cat.description}</p>
                    </div>
                    <p className="mt-auto pt-5 t-eyebrow text-ink-3">
                      {cat.count} {cat.count === 1 ? "test" : "tests"}
                    </p>
                  </article>
                ))
              )}
            </div>
          </div>
          {/* step the column by hand: one arrow in each fade, outside the masked column */}
          <button
            type="button"
            aria-label="Previous category"
            className="yd-marquee-prev absolute left-1/2 top-5 z-10 grid h-12 w-12 -translate-x-1/2 place-items-center rounded-full border border-ink/15 bg-white text-ink shadow-[0_12px_28px_-16px_rgba(43,33,24,0.35)] transition-[background-color,border-color,color,transform] duration-300 hover:-translate-y-0.5 hover:border-orange hover:bg-orange hover:text-cream focus-visible:border-orange focus-visible:outline-none active:translate-y-0 lg:top-[calc(var(--host-header)+0.75rem)]"
          >
            <ArrowRight className="h-5 w-5 -rotate-90" />
          </button>
          <button
            type="button"
            aria-label="Next category"
            className="yd-marquee-next absolute bottom-5 left-1/2 z-10 grid h-12 w-12 -translate-x-1/2 place-items-center rounded-full border border-ink/15 bg-white text-ink shadow-[0_12px_28px_-16px_rgba(43,33,24,0.35)] transition-[background-color,border-color,color,transform] duration-300 hover:translate-y-0.5 hover:border-orange hover:bg-orange hover:text-cream focus-visible:border-orange focus-visible:outline-none active:translate-y-0 lg:bottom-7"
          >
            <ArrowRight className="h-5 w-5 rotate-90" />
          </button>
          </div>
        </div>
      </section>
      )}

      {/* ---------------- MEMBERSHIP ----------------
          India: the three ways to start (the membership callout was trimmed 15 Oct). USA keeps the one strip in the page's
          cream and ink (brief 2026-09-23). */}
      {india ? (
        <>
          <ThreeWays content={waysIndia} />
        </>
      ) : (
      <section aria-labelledby="yd-membership-h" className="relative border-b border-line/80 bg-cream text-ink">
        <div className="site-container flex flex-wrap items-center justify-between gap-x-10 gap-y-6 py-9 sm:py-11">
          <div className="max-w-[760px]">
            <span className="t-eyebrow">Mr Yoda membership</span>
            <p id="yd-membership-h" className="mt-2 t-title-lg">{membershipCopy}</p>
            <p className="mt-2 t-secondary">Every plan runs for a year and covers the whole family. Non-members can book the same panel at full price.</p>
          </div>
          <Link href="/#plans" className="ybtn ybtn-primary shrink-0">
            See memberships <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
      )}

      {/* ---------------- FRAT ----------------
          India: the FRAT spotlight (India brief item 7). USA keeps the editorial image reveal below. */}
      {india ? (
        <FratSpotlight content={fratIndia} />
      ) : (
      <section className="yd-light relative overflow-hidden bg-orange py-16 text-cream sm:py-20 lg:py-28">
          <div className="site-container relative grid items-center gap-10 sm:gap-12 lg:grid-cols-[0.84fr_1.16fr] lg:gap-16">
            <div className="relative z-10">
              <span className="gs-fade inline-flex items-center t-eyebrow">
                {fratIntro.eyebrow}
              </span>
              <h2 className="gs-fade mt-5 max-w-none t-h2 sm:mt-6 lg:max-w-[640px]">
                {fratIntro.headline}
              </h2>
              <p className="gs-fade mt-6 max-w-xl t-lead sm:mt-8">
                {fratIntro.body}
              </p>
              <div className="gs-fade mt-7 sm:mt-9">
                <Link href="/yodaara/frat" className="ybtn ybtn-light">
                  {fratIntro.cta}
                </Link>
              </div>
            </div>

            <div className="relative">
              <div className="gs-mask-reveal relative aspect-[16/10] overflow-hidden rounded-[2rem] shadow-[0_40px_100px_-40px_rgba(43,33,24,0.55)] sm:aspect-[4/3] sm:rounded-[2.25rem] lg:h-[min(68svh,680px)] lg:min-h-[520px] lg:aspect-auto">
                <div className="gs-mask-media absolute inset-0">
                  <Image
                    src="/yodaara/images/frat-lab-clay.png"
                    alt="Clay-style child examining a blood sample beside laboratory tubes and a microscope"
                    fill
                    sizes="(max-width: 1024px) 100vw, 58vw"
                    className="object-cover"
                  />
                </div>
                <div className="pointer-events-none absolute inset-0 bg-ink/10" />
              </div>
              <p className="gs-fade font-editorial relative mt-4 rounded-[1.35rem] border border-cream/20 bg-ink/90 p-5 text-[clamp(1rem,1.25vw,1.2rem)] leading-relaxed text-cream/90 shadow-soft sm:mt-5 md:absolute md:inset-x-7 md:bottom-7 md:mt-0 md:bg-ink/72 md:p-7 md:backdrop-blur-md">
                {fratIntro.note}
              </p>
            </div>
          </div>
      </section>
      )}

      {/* ---------------- WHY ACTING EARLY (pinned scroll story) ---------------- */}
      {/* USA only. India dropped its early-years story, with the membership callout, How it works and
          Specialists, after Joey's trimming review (15 Oct); their copy stays in lib/yodaara/content.ts. */}
      {!india && <WhyEarlyStory eyebrow="Why acting early matters" {...whyEarly} key="us" />}

      {/* ---------------- India: the sections after the story (India brief items 9 onward) ---------------- */}
      {india && (
        <>
          <MyHealthSection content={myHealthIndia} />
          <FounderStory content={founderIndia} />
          <SignsSection content={signsIndia} />
        </>
      )}

      {/* ---------------- FAQ: the site's shared block, five here, the rest on /faqs ---------------- */}
      {/* India: all of Joey's questions here (item 14); USA: its first five, the rest on /faqs */}
      <HomeFaq items={country === "USA" ? YODAARA_FAQS_US.slice(0, YODAARA_FAQS_ON_PAGE) : YODAARA_FAQS} moreHref="/faqs#yodaara" compact />

      {/* India: the closing band (item 15) */}
      {india && <FinalCta content={closingIndia} />}
      {india && <IndiaBookingFloat />}

    </div>
  );
}
