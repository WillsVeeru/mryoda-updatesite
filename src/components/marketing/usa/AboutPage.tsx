"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import Reveal from "../Reveal";
import { Wrap, Section, Label } from "../Shared";
import { ArrowRight, Pin } from "../ui";
import { PauseIcon, PlayIcon } from "../ExploreBanner";
import { FOOTPRINT_PINS } from "./us-dots";
import { UsDotMap } from "./UsDotMap";
import { LeadershipGrid } from "../LeadershipTeam";

/* ============================================================
   About Us (/about, USA): the content brief section by section.
   A light editorial hero, the lab and its trust cards, why the
   company exists with the three-step experience on a dark band,
   coverage with the footprint map, the leadership team, the
   wider product family, and how to get in touch.
   ============================================================ */

export const CARD = "rounded-[24px] border border-hair-strong bg-white";

/* section head with the brief's H2 and one or two description paragraphs */
export function Head({ eyebrow, title, paragraphs, center = false, light = false }: { eyebrow?: string; title: string; paragraphs?: readonly string[]; center?: boolean; light?: boolean }) {
  return (
    <Reveal variant="fade" className={`mb-14 max-w-[820px] max-[600px]:mb-10 ${center ? "mx-auto text-center" : ""}`}>
      {eyebrow && <Label className={light ? "text-brand-bright" : ""}>{eyebrow}</Label>}
      <Reveal as="h2" variant="words" className={`t-h2 ${center ? "text-balance" : ""} ${eyebrow ? "mt-[18px]" : ""} ${light ? "text-white" : ""}`}>{title}</Reveal>
      {paragraphs?.map((p) => (
        <p key={p} className={`mt-6 max-w-[680px] t-lead ${light ? "text-white/90" : ""} ${center ? "mx-auto" : ""}`}>{p}</p>
      ))}
    </Reveal>
  );
}

/* ---------- Hero ---------- */
function Hero() {
  return (
    /* one viewport tall on desktop: the copy and photo sit centred in the space under the
       header, and the photo takes its height from the viewport so nothing spills below */
    <section className="relative -mt-[4.75rem] flex min-h-[100svh] flex-col overflow-hidden bg-[#FAFAF7] pb-12 pt-[128px] max-[900px]:min-h-0 max-[900px]:pb-14 max-[600px]:-mt-[4.75rem] max-[600px]:pb-8 max-[600px]:pt-[104px]">
      <div aria-hidden className="pointer-events-none absolute -right-40 -top-40 h-[560px] w-[560px] rounded-full bg-brand/10 blur-[120px]" />
      <Wrap className="flex w-full flex-1 items-center">
        <div className="grid w-full grid-cols-[1.05fr_.95fr] items-center gap-16 max-[900px]:grid-cols-1 max-[900px]:gap-8 max-[600px]:gap-6">
          <Reveal>
            <Label>About Us</Label>
            <h1 className="mt-6 t-h1 font-64 max-[900px]:font-48 max-[600px]:font-40">
              Lab Testing That Starts With You, Not A Referral.
            </h1>
            <p className="mt-7 max-w-[560px] t-lead">
              Mr. Yoda makes healthcare testing simpler by bringing trusted diagnostics, convenient access, and clear results together in one seamless experience.
            </p>
            <p className="mt-4 max-w-[560px] t-lead font-medium text-ink">
              No referrals. No unnecessary complexity. Just reliable testing designed around you.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <a href="/shop-tests" className="btn-primary px-7 py-3.5">
                Shop Tests <ArrowRight className="h-4 w-4" />
              </a>
              <a href="/membership" className="btn-secondary px-7 py-3.5">
                Memberships
              </a>
              <a href="#contact" className="btn-secondary px-7 py-3.5">
                Contact Us <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </Reveal>
          <Reveal variant="image" delay={120} className="max-[900px]:order-first">
            <div className="relative h-[min(68svh,640px)] overflow-hidden rounded-[32px] shadow-[0_40px_90px_-50px_rgba(13,56,43,.55)] max-[900px]:h-[40svh] max-[600px]:h-[30svh]">
              <img src="/how-step-2.jpg" alt="A woman relaxing at home with a cup in her hands" className="absolute inset-0 h-full w-full object-cover object-[50%_35%]" />
            </div>
          </Reveal>
        </div>
      </Wrap>
    </section>
  );
}

/* ---------- The Lab ---------- */
const ShieldIcon = ({ className = "h-5 w-5" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
    <path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.2 7.5 9.5 4.3-1.3 7.5-4.9 7.5-9.5V6L12 3Z" />
    <path d="m9 12 2 2 4-4.5" />
  </svg>
);
const LockIcon = ({ className = "h-5 w-5" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
    <rect x="4.5" y="10.5" width="15" height="10" rx="2.5" />
    <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
    <circle cx="12" cy="15.5" r="1.2" fill="currentColor" stroke="none" />
  </svg>
);
const StethoscopeIcon = ({ className = "h-5 w-5" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
    <path d="M6 3v6a5 5 0 0 0 10 0V3" />
    <path d="M11 14v2a4.5 4.5 0 0 0 9 0v-2" />
    <circle cx="20" cy="12" r="2" />
  </svg>
);

const TRUST = [
  { title: "CLIA Certified", text: "High-quality testing aligned with U.S. laboratory standards.", Icon: ShieldIcon },
  { title: "HIPAA Compliant", text: "Your health information is handled with privacy and security.", Icon: LockIcon },
  { title: "Physician Reviewed", text: "Results supported by experienced healthcare professionals.", Icon: StethoscopeIcon },
] as const;

function LabSection() {
  return (
    <Section>
      <Wrap>
        <Head
          center
          eyebrow="The Lab"
          title="Powered By Trusted Laboratory Infrastructure."
          paragraphs={[
            "Every test ordered through Mr. Yoda is processed through CLIA-certified laboratory infrastructure with experienced healthcare professionals and quality standards you can trust.",
            "From sample collection to final results, we focus on accuracy, transparency, and making healthcare easier to access.",
          ]}
        />
        <div className="grid grid-cols-3 gap-4 max-[760px]:grid-cols-1">
          {TRUST.map(({ title, text, Icon }, i) => (
            <Reveal key={title} delay={i * 80} className="h-full">
              <div className={`${CARD} h-full p-7`}>
                <span className="grid h-12 w-12 place-items-center rounded-full bg-brand/12 text-accentink"><Icon className="h-[22px] w-[22px]" /></span>
                <h3 className="mt-6 t-title">{title}</h3>
                <p className="mt-2 t-secondary">{text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Wrap>
    </Section>
  );
}

/* ---------- Why We Built Mr. Yoda + The Experience ---------- */
const EXPERIENCE = [
  { n: "01", title: "Choose Your Test", text: "Select from a wide range of health tests designed around your needs.", image: "/how-step-1.jpg", position: "object-[60%_center]" },
  { n: "02", title: "Get Your Sample Collected", text: "A trained professional visits your location for convenient sample collection.", image: "/how-step-2.jpg", position: "object-[50%_40%]" },
  { n: "03", title: "Understand Your Results", text: "Receive clear reports designed to help you make informed health decisions.", image: "/how-step-3.jpg", position: "object-[55%_35%]" },
] as const;
/* The three steps as wide cards on a rail that glides right to left in a seamless loop
   (three copies of the set, moved by one third, the same trick as the DNA Decoder
   strips). It rests while the cursor is over it or the section is off screen, and a
   play / pause control sits beneath. */
const CARD_W = "min(720px, 84vw)";
const GLIDE_S = 34;
const RAIL_COPIES = 3;

function ExperienceRail() {
  const trackRef = useRef<HTMLDivElement>(null);
  const glide = useRef<gsap.core.Tween | null>(null);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  const hovered = useRef(false);
  const onScreen = useRef(true);

  const settle = () => {
    const g = glide.current;
    if (!g) return;
    if (pausedRef.current || hovered.current || !onScreen.current) g.pause(); else g.play();
  };

  useEffect(() => {
    const track = trackRef.current;
    if (!track || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const g = gsap.to(track, { xPercent: -100 / RAIL_COPIES, duration: GLIDE_S, ease: "none", repeat: -1 });
    glide.current = g;
    const io = new IntersectionObserver(([e]) => { onScreen.current = e.isIntersecting; settle(); }, { threshold: 0.1 });
    io.observe(track);
    return () => { io.disconnect(); g.kill(); glide.current = null; };
  }, []);

  const toggle = () => {
    pausedRef.current = !pausedRef.current;
    setPaused(pausedRef.current);
    settle();
  };

  return (
    <div>
      <div
        className="overflow-hidden"
        onPointerEnter={() => { hovered.current = true; settle(); }}
        onPointerLeave={() => { hovered.current = false; settle(); }}
      >
        <div ref={trackRef} className="flex w-max will-change-transform">
          {Array.from({ length: RAIL_COPIES }, (_, copy) =>
            EXPERIENCE.map((step) => (
              <article key={`${copy}-${step.n}`} aria-hidden={copy > 0} className={`${CARD} mr-5 shrink-0 overflow-hidden`} style={{ width: CARD_W }}>
                <span className="relative block aspect-[16/9] overflow-hidden">
                  <img src={step.image} alt="" className={`absolute inset-0 h-full w-full object-cover ${step.position}`} />
                </span>
                <div className="p-7 max-[600px]:p-6">
                  <span className="t-chip text-accentink tabular-nums">{step.n}</span>
                  <h3 className="mt-2 t-title-lg">{step.title}</h3>
                  <p className="mt-2 max-w-[560px] t-body">{step.text}</p>
                </div>
              </article>
            )),
          )}
        </div>
      </div>

      <div className="mt-8 flex justify-center motion-reduce:hidden">
        <button
          type="button"
          onClick={toggle}
          aria-label={paused ? "Play" : "Pause"}
          className="grid h-12 w-12 place-items-center rounded-full bg-[#E9EEE9] text-ink transition-colors hover:bg-[#ecf7ee]"
        >
          {paused ? <PlayIcon className="h-4 w-4" /> : <PauseIcon className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );
}

function WhySection() {
  return (
    <Section tint className="overflow-hidden">
      <Wrap>
        <Head
          center
          eyebrow="Why We Built Mr. Yoda"
          title="Because Healthcare Testing Should Be Simpler."
          paragraphs={[
            "Getting a blood test shouldn't mean finding a doctor, waiting for appointments, dealing with referrals, or struggling to understand your results.",
            "Mr. Yoda was created to remove those barriers, making healthcare testing more convenient, accessible, and easier to understand.",
          ]}
        />
        <Reveal variant="fade" className="mb-6 text-center">
          <span className="t-eyebrow">The Experience</span>
        </Reveal>
      </Wrap>
      <Reveal>
        <ExperienceRail />
      </Reveal>
    </Section>
  );
}

/* ---------- Where We Are Today + footprint ---------- */
const LOCATIONS = ["Virginia", "Alabama", "North Texas"] as const;
const FOOTPRINT_STATS = [
  { big: "20+", small: "States Presence" },
  { big: "500+", small: "Active Partnerships" },
] as const;
const FOOTPRINT_NOTES = [
  { small: "Regional support structure for", big: "Localized Operations" },
  { small: "Dedicated account management", big: "across workflows" },
  { small: "Scalable model designed for", big: "multi-site healthcare operations" },
] as const;

/* the Gulf states sit close together, so their labels fan out instead of all reading rightwards */
const LABEL_SIDE = { Mississippi: "left", Alabama: "below" } as const;

function Footprint() {
  return (
    <div className={`${CARD} p-10 max-[900px]:p-7 max-[600px]:p-5`}>
      <div className="grid grid-cols-[.85fr_1.15fr] items-center gap-12 max-[900px]:grid-cols-1 max-[900px]:gap-8">
        <div>
          <h3 className="t-h3">Our Footprint</h3>
          <div className="mt-6 grid grid-cols-2 gap-4 max-[400px]:grid-cols-1">
            {FOOTPRINT_STATS.map((s) => (
              <div key={s.big} className="rounded-[20px] bg-[#EEF5EF] p-5">
                <div className="t-price font-40 text-accentink">{s.big}</div>
                <div className="mt-2 t-secondary">{s.small}</div>
              </div>
            ))}
          </div>
          <ul className="mt-7 divide-y divide-hair">
            {FOOTPRINT_NOTES.map((n) => (
              <li key={n.big} className="py-3.5 first:pt-0 last:pb-0">
                <p className="t-caption">{n.small}</p>
                <p className="mt-0.5 t-title-sm">{n.big}</p>
              </li>
            ))}
          </ul>
        </div>
        <div className="max-[900px]:order-first">
          <UsDotMap pins={FOOTPRINT_PINS} labelSide={LABEL_SIDE} ariaLabel="Map of the United States with Mr. Yoda locations marked" />
        </div>
      </div>
    </div>
  );
}

function CoverageSection() {
  return (
    <Section line>
      <Wrap>
        <Head
          center
          eyebrow="Where We Are Today"
          title="Healthcare Access Across The U.S."
          paragraphs={[
            "Mr. Yoda currently supports healthcare testing across multiple locations with convenient home collection and walk-in options.",
            "We continue expanding access to make quality diagnostics available to more communities.",
          ]}
        />
        <div className="grid grid-cols-3 gap-4 max-[760px]:grid-cols-1">
          {LOCATIONS.map((name, i) => (
            <Reveal key={name} delay={i * 80} className="h-full">
              <div className={`${CARD} flex h-full items-center gap-4 p-6`}>
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-emerald/10 text-accentink"><Pin className="h-5 w-5" /></span>
                <div>
                  <h3 className="t-title-sm">{name}</h3>
                  <p className="mt-0.5 t-secondary">Home collection and walk-in testing.</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal delay={120} className="mt-6">
          <Footprint />
        </Reveal>
      </Wrap>
    </Section>
  );
}

/* ---------- Our Leadership Team ---------- */
/* names and titles as printed on the supplied portrait cards */
function LeadershipSection() {
  return (
    <Section tint line>
      <Wrap>
        <Head
          center
          title="Our Leadership Team"
          paragraphs={["Behind Mr. Yoda is a team of healthcare, technology, and operations leaders committed to making diagnostics more accessible, reliable, and patient-focused."]}
        />
        <LeadershipGrid />
      </Wrap>
    </Section>
  );
}

/* ---------- Beyond Blood Work ---------- */
const PRODUCTS = [
  { name: "DNA Decoder", href: "/dna-decoder", image: "/plans/dna-decoder.webp", position: "object-center", text: "Genetic testing for disease risk, medication response and carrier status, explained in plain language." },
  { name: "MedMatch", href: "/medmatch", image: "/plans/medmatch-plus.webp", position: "object-center", text: "See how your body processes common medications before you ever take them." },
  { name: "Yodaara", href: "/yodaara", image: "/yodaara.jpg", position: "object-center", text: "Explore developmental insights and genetic support designed for children and families." },
] as const;

function ProductsSection() {
  return (
    <Section line>
      <Wrap>
        <Head
          center
          eyebrow="Beyond Blood Work"
          title="One Platform. Multiple Ways To Understand Your Health."
          paragraphs={["Beyond routine testing, Mr. Yoda brings advanced health insights together to help you better understand your body."]}
        />
        <div className="flex flex-wrap justify-center gap-4">
          {PRODUCTS.map((p, i) => (
            <Reveal key={p.name} delay={i * 80} className="h-full w-full max-w-[420px]">
              <a href={p.href} className={`${CARD} group flex h-full flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_30px_70px_-45px_rgba(13,56,43,.5)]`}>
                <span className="relative block aspect-[16/10] overflow-hidden">
                  <img src={p.image} alt="" className={`absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04] ${p.position}`} />
                </span>
                <span className="flex flex-1 flex-col p-7">
                  <h3 className="t-title-lg">{p.name}</h3>
                  <p className="mt-2 t-secondary">{p.text}</p>
                  <span className="mt-auto inline-flex items-center gap-1.5 pt-6 t-label text-accentink">
                    Explore {p.name}
                    <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-[3px]" />
                  </span>
                </span>
              </a>
            </Reveal>
          ))}
        </div>
      </Wrap>
    </Section>
  );
}

/* ---------- Contact Us ---------- */
const CONTACTS = [
  { label: "Support", email: "support@mryoda.com" },
  { label: "Partnerships", email: "partnerships@mryoda.com" },
] as const;

function ContactSection() {
  return (
    // the page ends here: a shorter tail so the footer follows the button closely
    <Section id="contact" line className="pb-8 max-[600px]:pb-6">
      <Wrap>
        <Reveal variant="fade" className="text-center">
          <Reveal as="h2" variant="words" className="t-h2">Contact Us</Reveal>
        </Reveal>
        <div className="mx-auto mt-12 grid max-w-[760px] grid-cols-2 gap-4 max-[600px]:grid-cols-1">
          {CONTACTS.map((c, i) => (
            <Reveal key={c.email} delay={i * 80} className="h-full">
              <a href={`mailto:${c.email}`} className={`${CARD} group flex h-full flex-col p-7 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_30px_70px_-45px_rgba(13,56,43,.5)]`}>
                <span className="t-eyebrow">{c.label}</span>
                <span className="mt-3 break-all t-title-sm">{c.email}</span>
              </a>
            </Reveal>
          ))}
        </div>
        <Reveal delay={160} className="mt-10 text-center">
          <a href="/contact" className="btn-secondary px-7 py-3.5">
            Contact Us <ArrowRight className="h-4 w-4" />
          </a>
        </Reveal>
      </Wrap>
    </Section>
  );
}

export function AboutPage() {
  return (
    // data-canvas="soft": the page ends on the soft ground, so the footer paints and fades from it
    <div data-canvas="soft">
      <Hero />
      <LabSection />
      <WhySection />
      <CoverageSection />
      <LeadershipSection />
      <ProductsSection />
      <ContactSection />
    </div>
  );
}
