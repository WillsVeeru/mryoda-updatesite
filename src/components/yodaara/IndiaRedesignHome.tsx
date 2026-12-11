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
import { handwritten } from "@/lib/yodaara/fonts";
import { YODAARA_FAQS, YODAARA_FAQS_US, YODAARA_FAQS_ON_PAGE } from "@/lib/faq-data";
import { RD_ICONS } from "@/lib/yodaara/redesign-icons";
import { useYdCopy, ydPhoto } from "@/lib/yodaara/useYdCopy";

gsap.registerPlugin(ScrollTrigger, SplitText);

/* ---------- Yodaara India page, redesign (Joey's V2 notes on the homepage and Yodaara, 19 Oct 2026) ----------
   Built from the "Yodaara Page Redesign" canvas, with the page's real copy (content.ts, Joey's word for word), the
   real booking buttons (cart, callback) and the real test list. Joey's point 3, in her order: hero kept · booking as
   two cards (panel + Initial Membership) · the 8 body systems as one screen of cards, a tap shows that system's tests ·
   three ways to start as photo cards · FRAT as a 3-step picture · six illustrated sign cards · founder · FAQ · closing.

   21 Oct, the user's notes, in order: the pictures follow the home page's look (soft daylight, muted, minimal); the sign
   cards and the FRAT picture are matte clay renders, as the home page's "What we test" art is; no phone screens; every
   section is one screen; and it looks and moves like the previous Yodaara page: the same cream panels inset from the page
   edge, the same buttons (the hero's rainbow lit once the photo has filled the panel), the same GSAP motion.
   Motion, from laptop size up (the previous page's own recipe): the hero photo grows to fill its panel while the copy
   turns cream and the panel stays pinned; booking and FRAT are two-card stacks, the second card sliding up over the
   first; headings rise line by line from behind a mask, everything else fades up as it enters. Phones and tablets, and
   reduced motion, get the same content in plain panels. Styles: src/app/yodaara/india-redesign.css, all under .yrd.
   The earlier layout stays in IndiaReferenceHome. */

const IMG = "/yodaara/images/redesign";
/* the hero photo is one wide picture (the boy centred low, an open wall above him, window light from the left) for both
   the card and the full panel it grows into, so the grow starts on exactly the card's crop and the headline lands on the
   open wall */
const HERO_FOCUS = "50% 62%";
// US hero (kids on a windy hill, portrait photo): keep heads clear of the handwritten note on phones
const HERO_FOCUS_US = "50% 40%";
const { systems: SYS_ICONS, check: CHECK, arrow: ARROW, play: PLAY } = RD_ICONS;

function Ico({ d, size = 16, color }: { d: string; size?: number; color?: string }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 -960 960 960" fill={color ?? "currentColor"}>
      <path d={d} />
    </svg>
  );
}

const SIGN_IMG = [
  "sign-clay-1-eye-contact",
  "sign-clay-2-speech",
  "sign-clay-3-name",
  "sign-clay-4-repeating",
  "sign-clay-5-sound-touch",
  "sign-clay-6-social-cues",
] as const;

const FRAT_STEPS = [
  { title: "Folate goes in", text: "Folate from food travels in the blood." },
  { title: "Antibodies block it", text: "They can stop folate from reaching the brain." },
  { title: "The test finds them", text: "FRAT spots those antibodies in one blood sample." },
];

/* the USA renders this page too since 11 Nov 2026 (user: "carry same design as India, with USA faces"): the copy
   comes from useYdCopy (India's words, US prices and My Health in place of Initial Membership), photos with people
   from ydPhoto (American families) */
export default function IndiaRedesignHome() {
  const { us, heroIndia, trustIndia, bookingIndia, systemsIndia, waysIndia, fratIndia, founderIndia, signsIndia, closingIndia, panelHeroIndia, panelCategoriesIndia } = useYdCopy();
  const rootRef = useRef<HTMLDivElement>(null);
  const [sys, setSys] = useState(0);
  const cat = panelCategoriesIndia[sys];
  const faqs = (us ? YODAARA_FAQS_US : YODAARA_FAQS).slice(0, YODAARA_FAQS_ON_PAGE);
  const [headA] = heroIndia.headline.split("your child's symptoms.");
  const [panelCard, memberCard] = bookingIndia.cards;
  const blocks = ("blocks" in memberCard && memberCard.blocks) || [];
  const memberBlock = blocks[0] as { heading: string; points: string[] } | undefined;
  const familyBlock = blocks[1] as { heading: string; text: string } | undefined;
  const wayImg = ["video-call", "tube-still", "mother-reading"] as const;
  const wayAlt = [
    "Parents on a video call with a doctor while their son draws beside them",
    "A small blood-collection tube resting on a folded linen cloth by a window",
    "A mother and her young son reading a picture book together on the sofa",
  ];
  const wayObj = ["50% 55%", "40% 60%", "62% 50%"];

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const mm = gsap.matchMedia(root);

    /* laptop size up: the pins go first (ScrollTrigger works out every later start from the space the pins above add) */
    mm.add("(min-width: 1024px) and (min-height: 560px) and (prefers-reduced-motion: no-preference)", () => {
      // hero: the photo card grows until it fills the whole panel, the copy turns cream over it, the panel holds open.
      // Every line stays on screen (user, 21 Oct: key info was fading out while scrolling): the stat, the subline, the
      // note and the trust row turn cream too, the trust row's white bar turning to glass
      const hero = root.querySelector<HTMLElement>(".yrd-hero");
      const card = root.querySelector<HTMLElement>(".yrd-hero-card");
      const fill = root.querySelector<HTMLElement>(".yrd-hero-fill");
      if (hero && card && fill) {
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
        gsap.fromTo(fill, { autoAlpha: 0 }, { autoAlpha: 1, duration: 1, ease: "power2.out", delay: 0.25 });
        const GROW = 80;
        const HOLD = 50;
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
          { left: () => box().x, top: () => box().y, width: () => box().w, height: () => box().h, borderRadius: 24 },
          { left: 0, top: 0, width: () => hero.offsetWidth, height: () => hero.offsetHeight, borderRadius: 0, ease: "none" },
          0,
        )
          .to(fill.querySelector(".yrd-hero-shade"), { opacity: 1, ease: "none" }, 0)
          .to(hero.querySelectorAll("[data-rv-ink]"), { color: "#faf5ec", ease: "none" }, 0)
          .to(hero.querySelectorAll("[data-rv-ink-soft]"), { color: "rgba(250,245,236,.84)", ease: "none" }, 0)
          .to(hero.querySelectorAll(".yrd-trust"), { backgroundColor: "rgba(250,245,236,.14)", ease: "none" }, 0)
          .to(hero.querySelectorAll(".yrd-trust svg"), { fill: "#faf5ec", ease: "none" }, 0);
        tl.to({}, { duration: (tl.duration() * HOLD) / GROW });
      }

      // booking and FRAT: two-card stacks; the second card slides up over the first while the first eases back
      root.querySelectorAll<HTMLElement>("[data-deck]").forEach((deck) => {
        const slides = gsap.utils.toArray<HTMLElement>(deck.querySelectorAll(":scope > .yrd-slide"));
        if (slides.length < 2) return;
        const HOLD_S = 0.45;
        const SLIDE = 0.95;
        const units = HOLD_S + (slides.length - 1) * (SLIDE + HOLD_S);
        deck.classList.add("yrd-deck-pinned");
        const tl = gsap.timeline({
          defaults: { ease: "power2.inOut" },
          scrollTrigger: {
            trigger: deck,
            start: "top top",
            end: () => `+=${units * window.innerHeight}`,
            pin: true,
            scrub: 0.8,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });
        tl.to({}, { duration: HOLD_S });
        slides.slice(1).forEach((slide, k) => {
          tl.fromTo(slide, { y: () => window.innerHeight }, { y: 0, duration: SLIDE });
          tl.to(slides[k], { scale: 0.94, opacity: 0.55, duration: SLIDE }, "<");
          tl.to({}, { duration: HOLD_S });
        });
      });

      return () => root.querySelectorAll("[data-deck]").forEach((d) => d.classList.remove("yrd-deck-pinned"));
    });

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const desk = window.matchMedia("(min-width: 1024px) and (min-height: 560px)").matches;
      const inDeck = (el: Element) => desk && !!el.closest("[data-deck]");

      // hero: the copy settles in once; under laptop size the photo does not grow, so the rainbow comes on once settled
      gsap.from(root.querySelectorAll("[data-rv-hero-in]"), {
        opacity: 0,
        y: 24,
        duration: 1,
        ease: "power3.out",
        stagger: 0.08,
        delay: 0.1,
      });

      // headings rise line by line from behind a mask
      root.querySelectorAll<HTMLElement>("[data-rv-split]").forEach((h) => {
        if (inDeck(h)) return;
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
      const fades = gsap.utils.toArray<HTMLElement>(root.querySelectorAll("[data-rv-fade]")).filter((el) => !inDeck(el));
      gsap.set(fades, { opacity: 0, y: 28 });
      ScrollTrigger.batch(fades, {
        start: "top 90%",
        once: true,
        onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 0.9, ease: "power2.out", stagger: 0.08, overwrite: true }),
      });
    });

    return () => mm.revert();
  }, []);

  return (
    <div ref={rootRef} className="yrd">
      {/* 1 · hero (Joey: "the opening looks good", kept) */}
      <div className="yrd-hero-pin">
        <section aria-labelledby="yrd-hero-h" className="yrd-hero yrd-panel">
          <div aria-hidden className="yrd-hero-fill">
            <Image src={ydPhoto("hero-center", us)} alt="" fill priority sizes="100vw" style={{ objectFit: "cover", objectPosition: us ? HERO_FOCUS_US : HERO_FOCUS }} />
            <div className="yrd-hero-shade" />
          </div>
          <div className="yrd-wrap yrd-hero-body">
            <h1 id="yrd-hero-h" data-rv-hero-in data-rv-ink className="yrd-h1">
              {headA}
              <em data-rv-ink>your child&rsquo;s symptoms.</em>
            </h1>
            <div className="yrd-hero-grid">
              <div data-rv-hero-in className="yrd-hero-stat">
                <p className="yrd-stat-n" data-rv-ink>21</p>
                <p className="yrd-stat-l" data-rv-ink>tests across 8 body systems</p>
                <p className="yrd-stat-s" data-rv-ink-soft>One sample, collected at home</p>
              </div>
              <div data-rv-hero-in className="yrd-photo">
                <div className="yrd-photo-img yrd-hero-card">
                  <Image
                    src={ydPhoto("hero-center", us)}
                    alt={us ? "Two boys running across a windy, grassy hill" : "A young boy looking out of a sunlit window"}
                    fill
                    priority
                    sizes="(min-width: 1024px) 33vw, 100vw"
                    style={{ objectFit: "cover", objectPosition: us ? HERO_FOCUS_US : HERO_FOCUS }}
                  />
                </div>
                <p data-rv-ink aria-hidden="true" className={`yrd-note ${handwritten.className}`}>
                  {heroIndia.note[0]}
                  <br />
                  {heroIndia.note[1]}
                  <br />
                  {heroIndia.note[2]}
                </p>
              </div>
              <div data-rv-hero-in className="yrd-hero-copy">
                <p data-rv-ink-soft className="yrd-hero-sub">
                  {heroIndia.subline}
                </p>
                {/* the rainbow is on from the start (user, 21 Oct: "by default gradient, without hover") */}
                <Link href="/yodaara/panel/" className="ybtn ybtn-primary rv-hero-cta" data-lit="true">
                  {heroIndia.primary}
                  <Ico d={ARROW} />
                </Link>
                <p className="yrd-hero-alt" data-rv-ink>
                  <BookLink item="screening" className="yrd-link yrd-link-u">
                    {heroIndia.secondary}
                  </BookLink>
                </p>
              </div>
            </div>
            <div data-rv-hero-in data-rv-ink-soft className="yrd-trust">
              {trustIndia.map((t) => (
                <span key={t}>
                  <Ico d={CHECK} color="var(--yrd-rust)" />
                  {t}
                </span>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* 2 · booking: two cards, one after the other, prices visible */}
      <div id="book" data-deck className="yrd-deck">
        <section aria-labelledby="yrd-book-h" className="yrd-slide yrd-panel">
          <div className="yrd-wrap yrd-fill">
            <div className="yrd-head">
              <h2 id="yrd-book-h" data-rv-split className="yrd-h2">
                {bookingIndia.headline}
              </h2>
              <p data-rv-fade className="yrd-lead">
                {bookingIndia.body}
              </p>
            </div>
            <article data-rv-fade className="yrd-hcard yrd-hcard-dark">
              <div className="yrd-hcard-img">
                <Image
                  src={ydPhoto("sample-hands", us)}
                  alt="A phlebotomist's gloved hands collecting a small blood sample from a child's forearm, held gently by his mother"
                  fill
                  sizes="(min-width: 1024px) 40vw, 100vw"
                  style={{ objectFit: "cover", objectPosition: "60% 45%" }}
                />
              </div>
              <div className="yrd-hcard-body">
                <h3>{panelCard.title}</h3>
                <p className="yrd-sub">With 12 months of {us ? "My Health" : "Initial Membership"}</p>
                <p className="yrd-price">
                  <i>{us ? "$" : "₹"}</i>
                  <b>{panelHeroIndia.price.replace(/^[₹$]/, "")}</b>
                  {panelHeroIndia.was && <small><s>{panelHeroIndia.was}</s></small>}
                </p>
                <div className="yrd-rule" />
                <ul className="yrd-ticks">
                  {panelCard.points.map((p) => (
                    <li key={p}>
                      <Ico d={CHECK} size={18} color="var(--yrd-gold)" />
                      {p}
                    </li>
                  ))}
                </ul>
                <Link href="/yodaara/panel/" className="ybtn ybtn-light rv-btn-rainbow yrd-cta-btn">
                  {bookingIndia.cta}
                  <Ico d={ARROW} />
                </Link>
              </div>
            </article>
          </div>
        </section>
        <section aria-label={memberCard.title} className="yrd-slide yrd-panel">
          <div className="yrd-wrap yrd-fill">
            <article data-rv-fade className="yrd-hcard yrd-hcard-flip">
              <div className="yrd-hcard-body">
                <h3>{memberCard.title}</h3>
                <p className="yrd-sub">Included with the panel</p>
                <p className="yrd-price">
                  <b>Included</b>
                  <small>worth {us ? "$99" : "₹999"} a year</small>
                </p>
                <div className="yrd-rule" />
                {/* the My Health mark leads the block it names (user, 21 Oct) */}
                <p className="yrd-block-h yrd-mh-head">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/myhealth/myhealth-logo.svg" alt="My Health" className="yrd-mh-logo" />
                  <span>{memberBlock?.heading?.replace(/^My Health,\s*/, "")}</span>
                </p>
                <ul className="yrd-ticks yrd-ticks-sm">
                  {memberBlock?.points?.map((p) => {
                    const [lead, ...rest] = p.split(": ");
                    return (
                      <li key={p}>
                        <Ico d={CHECK} size={18} color="var(--yrd-rust)" />
                        <span>
                          <b>{lead}:</b> {rest.join(": ")}
                        </span>
                      </li>
                    );
                  })}
                </ul>
                {familyBlock && (
                  <p className="yrd-family">
                    <b>{familyBlock.heading}.</b> {familyBlock.text}
                  </p>
                )}
                <Link href={bookingIndia.link.href} className="yrd-link">
                  {bookingIndia.link.label}
                  <Ico d={ARROW} />
                </Link>
              </div>
              <div className="yrd-hcard-img">
                <Image
                  src={ydPhoto("blocks-hands", us)}
                  alt="A mother and her child building a small tower of wooden blocks on a linen throw"
                  fill
                  sizes="(min-width: 1024px) 40vw, 100vw"
                  style={{ objectFit: "cover", objectPosition: "50% 62%" }}
                />
              </div>
            </article>
            <p data-rv-fade className="yrd-fine">
              {bookingIndia.footer} {bookingIndia.upgrade}
            </p>
          </div>
        </section>
      </div>

      {/* 3 · the 8 body systems: one screen of cards, a tap shows the tests */}
      <section aria-labelledby="yrd-sys-h" className="yrd-sec yrd-panel">
        <div className="yrd-wrap yrd-fill">
          <div className="yrd-head">
            <h2 id="yrd-sys-h" data-rv-split className="yrd-h2">
              {systemsIndia.headline}
            </h2>
            <p data-rv-fade className="yrd-lead">
              {systemsIndia.body}
            </p>
          </div>
          <div data-rv-fade className="yrd-sys">
            {systemsIndia.cards.map((c, i) => (
              <button key={c.name} type="button" aria-pressed={i === sys} onClick={() => setSys(i)}>
                <span className="yrd-tile">
                  <Ico d={SYS_ICONS[i]} size={24} />
                </span>
                <span className="yrd-sname">
                  <b>{c.name}</b>
                  <span>
                    {c.count} {c.count === 1 ? "test" : "tests"}
                  </span>
                </span>
              </button>
            ))}
          </div>
          <div data-rv-fade className="yrd-tests" aria-live="polite">
            <div className="yrd-tests-top">
              <b>{cat.name}</b>
              <span>{cat.description}</span>
              <Link href="/yodaara/panel/" className="yrd-link">
                {systemsIndia.link}
                <Ico d={ARROW} />
              </Link>
            </div>
            <div className="yrd-tests-grid">
              {cat.tests.map((t) => (
                <div key={t.name}>
                  <b>{t.name}</b>
                  <span>{t.detail}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4 · three ways to start: real photos and prices */}
      <section id="start" aria-labelledby="yrd-start-h" className="yrd-sec yrd-panel">
        <div className="yrd-wrap yrd-fill">
          <h2 id="yrd-start-h" data-rv-split className="yrd-h2">
            {waysIndia.headline}
          </h2>
          <div className="yrd-ways">
            {waysIndia.cards.map((card, i) => {
              const dark = "recommended" in card && card.recommended;
              const price = "price" in card ? card.price : i === 2 ? panelHeroIndia.price : "Free";
              const was = "was" in card ? card.was : undefined;
              const btn = `ybtn ${dark ? "ybtn-light rv-btn-rainbow" : "ybtn-ghost"}`;
              return (
                <article key={card.title} data-rv-fade className={`yrd-way${dark ? " yrd-way-dark" : ""}`}>
                  {dark && <span className="yrd-badge">Recommended</span>}
                  <div className="yrd-way-img">
                    <Image
                      src={ydPhoto(wayImg[i], us)}
                      alt={wayAlt[i]}
                      fill
                      sizes="(min-width: 1024px) 30vw, 100vw"
                      style={{ objectFit: "cover", objectPosition: wayObj[i] }}
                    />
                  </div>
                  <div className="yrd-way-body">
                    <h3>{card.title}</h3>
                    <p className="yrd-way-t">{card.text}</p>
                    <div className="yrd-way-foot">
                      <p className="yrd-way-price">
                        {price}
                        {was && <s>{was}</s>}
                      </p>
                      {"book" in card && card.book ? (
                        <BookLink item={card.book} className={btn}>
                          {card.cta}
                        </BookLink>
                      ) : (
                        <Link href={card.href} className={btn}>
                          {card.cta}
                        </Link>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
          <p data-rv-fade className="yrd-after">
            {waysIndia.callback[0]} <CallbackButton className="">{waysIndia.callback[1]}</CallbackButton> {waysIndia.callback[2]}
          </p>
        </div>
      </section>

      {/* 5 · FRAT: the three-step picture, then the numbers */}
      <div data-deck className="yrd-deck">
        <section aria-labelledby="yrd-frat-h" className="yrd-slide yrd-panel yrd-panel-art">
          <div className="yrd-wrap yrd-fill">
            <div className="yrd-head">
              <h2 id="yrd-frat-h" data-rv-split className="yrd-h2">
                {fratIndia.headline}
              </h2>
              <p data-rv-fade className="yrd-lead">
                {fratIndia.body}
              </p>
            </div>
            <figure data-rv-fade className="yrd-frat-fig">
              <div className="yrd-frat-img">
                <Image
                  src={`${IMG}/frat-clay.jpg`}
                  alt="Three clay scenes: folate travels along a blood vessel; antibodies crowd the gateway to the brain and block it; a test tube and magnifying glass spot the antibodies in a blood sample"
                  fill
                  sizes="(min-width: 1440px) 1100px, 100vw"
                  style={{ objectFit: "cover" }}
                />
              </div>
              <figcaption className="yrd-steps">
                {FRAT_STEPS.map((s, i) => (
                  <span key={s.title}>
                    <i>{i + 1}</i>
                    <span>
                      <b>{s.title}</b>
                      <em>{s.text}</em>
                    </span>
                  </span>
                ))}
              </figcaption>
            </figure>
          </div>
        </section>
        <section aria-label="FRAT in numbers" className="yrd-slide yrd-panel">
          <div className="yrd-wrap yrd-fill">
            <div data-rv-fade className="yrd-facts">
              {fratIndia.stats.map((s) => (
                <div key={s.value} className="yrd-fact">
                  <b>{s.value}</b>
                  <p>{s.text}</p>
                </div>
              ))}
              <div className="yrd-fact yrd-fact-dark">
                <p className="yrd-fp">{fratIndia.priceLabel}</p>
                <p className="yrd-fprice">
                  {fratIndia.price}
                  <s>{fratIndia.was}</s>
                </p>
                <div className="yrd-fcta">
                  <BookLink item="frat" className="ybtn ybtn-light rv-btn-rainbow">
                    {fratIndia.primary}
                  </BookLink>
                  <Link href="/yodaara/panel#cat-1" className="yrd-link">
                    {fratIndia.secondary}
                  </Link>
                </div>
              </div>
            </div>
            <p data-rv-fade className="yrd-small">
              {fratIndia.disclaimer} {fratIndia.pregnancy} <Link href="/yodaara/frat">{fratIndia.pregnancyLink}</Link>
            </p>
            <p data-rv-fade className="yrd-source">
              {fratIndia.source}
            </p>
          </div>
        </section>
      </div>

      {/* 6 · signs parents notice: six clay cards */}
      <section aria-labelledby="yrd-signs-h" className="yrd-sec yrd-panel">
        <div className="yrd-wrap yrd-fill">
          <div className="yrd-signs-top">
            <h2 id="yrd-signs-h" data-rv-split className="yrd-h2">
              {signsIndia.headline}
            </h2>
            <div data-rv-fade className="yrd-signs-cta">
              <p>{signsIndia.reassurance}</p>
              <BookLink item="screening" className="ybtn ybtn-primary">
                {signsIndia.cta}
              </BookLink>
            </div>
          </div>
          <div className="yrd-signs">
            {signsIndia.signs.map((s, i) => (
              <figure key={s} data-rv-fade>
                <div className="yrd-sign-img">
                  <Image src={`${IMG}/${SIGN_IMG[i]}.jpg`} alt="" fill sizes="(min-width: 1024px) 30vw, 100vw" style={{ objectFit: "cover" }} />
                </div>
                <figcaption>{s}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* 7 · the founder, compact */}
      {/* light, like the panels around it (user, 21 Oct: "no need brown" here or on the closing) */}
      <section aria-labelledby="yrd-founder-h" className="yrd-founder-sec yrd-panel">
        <div data-rv-fade className="yrd-founder">
            <div className="yrd-founder-img">
              <Image
                src={`${IMG}/founder.jpg`}
                alt="Sudhakar Kancharla, founder and CEO, telling the Yodaara story"
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                style={{ objectFit: "cover", objectPosition: "52% 20%" }}
              />
            </div>
            <div className="yrd-founder-copy">
              <h2 id="yrd-founder-h">{founderIndia.headline}</h2>
              <blockquote>&ldquo;{founderIndia.quote}&rdquo;</blockquote>
              <p className="yrd-who">
                <b>{founderIndia.name}</b> <span>{founderIndia.role}</span>
              </p>
              <VideoDialog
                videoId={founderIndia.videoId}
                title={founderIndia.videoTitle}
                trigger={(open) => (
                  <button type="button" onClick={open} className="ybtn ybtn-primary">
                    <Ico d={PLAY} />
                    {founderIndia.video}
                  </button>
                )}
              />
            </div>
        </div>
      </section>

      {/* 8 · FAQ, the first five */}
      <section aria-labelledby="yrd-faq-h" className="yrd-sec yrd-panel">
        <div className="yrd-wrap yrd-faq">
          <div data-rv-fade>
            <h2 id="yrd-faq-h" className="yrd-h2">
              Frequently asked questions
            </h2>
            <Link href="/faqs#yodaara" className="yrd-link">
              More frequently asked questions
              <Ico d={ARROW} />
            </Link>
          </div>
          <div data-rv-fade className="yrd-faq-list">
            {faqs.map((f, i) => (
              <details key={f.q} open={i === 0}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* 9 · closing */}
      <section aria-labelledby="yrd-close-h" className="yrd-close yrd-panel">
        <div className="yrd-wrap">
          <h2 id="yrd-close-h" data-rv-split className="yrd-h2">
            {closingIndia.headline}
          </h2>
          <p data-rv-fade className="yrd-lead">
            {closingIndia.body}
          </p>
          <div data-rv-fade className="yrd-cta">
            <Link href="/yodaara/panel/" className="ybtn ybtn-primary rv-hero-cta" data-lit="true">
              {closingIndia.primary}
              <Ico d={ARROW} />
            </Link>
            <CallbackButton className="ybtn ybtn-ghost">{closingIndia.secondary}</CallbackButton>
          </div>
        </div>
      </section>
    </div>
  );
}
