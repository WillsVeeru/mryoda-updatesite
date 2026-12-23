"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useInView } from "framer-motion";
import { useAccount } from "@/context/account.context";
import { useRegion, type Country } from "@/context/region.context";
import { MY_HEALTH_HREF } from "@/lib/site";
import {
  membershipSheetFor,
  DEFAULT_MEMBERSHIP_PLAN_ID,
  planIdsFor,
  planFor,
  membershipCheckoutHref,
  stageMembershipPurchase,
  type MembershipPlanDef,
  type MembershipPlanId,
  type MembershipSheet,
} from "@/lib/membership";
import { beginNavigation } from "@/lib/route-loader-boot";
import { Wrap } from "../Shared";
import { ArrowRight } from "../ui";
import { HomeFaq, type HomeFaqItem } from "../HomeFaq";
import { HOME_FAQS_US } from "@/lib/faq-data";
import { PlanDrawer, PlanDetailsButton, KIND_LABEL } from "../PlanDrawer";
import { UsaTestPackages } from "./TestPackages";
import { GenesBloodHero, type HeroPhoto } from "./GenesBloodHero";
import { MyHealthUseCases } from "./MyHealthUseCases";

/* ============================================================
   Health membership ("/" and /membership, both regions): the client's
   "Memberships & panels" plan sheet. A one-viewport hero with the offer
   and its two buttons, the region's plans from the sheet, and the catalog
   they unlock, grouped by category. Join stages the plan and goes to the
   membership checkout, which signs the visitor in first if needed. Plan
   names, prices, bullets and small print all read from src/lib/membership.ts
   (the sheet, verbatim) for the visitor's region; only the connective
   wording lives here. One design serves both: India's four plans in rupees
   and the USA's six in dollars (2026-09-15, "same usa home design for india
   page also but plans will change").
   ============================================================ */

/* "a, b and c" */
const andList = (items: readonly string[]) => (items.length <= 1 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`);
/* a sheet bullet dropped into the middle of a sentence; a brand name keeps its capital */
const lcFirst = (t: string) => (/^(Yoda|MyHealth|MedMatch|DNA|Mr)\b/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1));
/* "$499" / "₹4,999" -> the currency sign and the figure, so the display type can raise the sign */
const splitPrice = (label: string) => {
  const at = label.search(/\d/);
  return at > 0 ? { symbol: label.slice(0, at), amount: label.slice(at) } : { symbol: "", amount: label };
};

/* ---------- one region's sheet, plans and catalog ----------
   Every value on this page that changes with the region is derived here, from that region's plan
   sheet and catalog alone: no currency, price or plan name is written into the page. */
interface SheetFacts {
  country: Country;
  sheet: MembershipSheet;
  /* the sheet's plans, in its own order */
  plans: readonly MembershipPlanDef[];
  initial: MembershipPlanDef;
  premium: MembershipPlanDef;
  panels: readonly MembershipPlanDef[];
  memberships: readonly MembershipPlanDef[];
  /* the bullets every panel plan shares (its own panel line is the one that differs) */
  panelShared: readonly string[];
  /* the Premium marker bullet, cut two ways: "100+ biomarkers at each" and "100+ biomarkers"
     (India's sheet counts parameters rather than biomarkers) */
  markersAtEach: string;
  markersOnly: string;
  /* the Premium visit bullet as "2 testing visits a year" */
  visitsAYear: string;
  /* "Premium members get 2 testing visits with 100+ biomarkers at each." */
  offer: string;
  /* the hero counts the sheet's line-up, so no plan's facts stand for the rest */
  /* the client's hero headline, one line per row */
  headline: readonly string[];
  heroLine: string;
}

function regionData(country: Country) {
  const sheet = membershipSheetFor(country);
  /* an id the region does not sell falls back to the Initial Membership */
  const plans = planIdsFor(country).map((id) => planFor(country, id));
  const premium = planFor(country, "premium");
  const panels = plans.filter((p) => p.kind === "panel");
  const memberships = plans.filter((p) => p.kind === "membership");
  const visits = premium.points.find((pt) => /testing visit/i.test(pt)) ?? "";
  const markers = premium.points.find((pt) => /^\d+\+/.test(pt)) ?? "";
  const markersAtEach = markers.replace(/ visit$/, "");
  const facts: SheetFacts = {
    country,
    sheet,
    plans,
    initial: planFor(country, "initial"),
    premium,
    panels,
    memberships,
    panelShared: panels.length ? panels[0].points.filter((pt) => panels.every((p) => p.points.includes(pt))) : [],
    markersAtEach,
    markersOnly: markers.replace(/ at each.*$/, ""),
    visitsAYear: `${visits.replace(/ (per|a) year$/, "")} a year`,
    offer: `${premium.label} members get ${visits} with ${markersAtEach}.`,
    headline: country === "USA" ? ["Today's blood work.", "Tomorrow's risk."] : ["Today's report.", "Tomorrow's risk."],
    heroLine: country === "USA" ? "One membership. The same panel, twice a year." : "One membership, both answers.",
  };
  return { ...facts, included: includedFor(facts), milestones: milestonesFor(facts), faqs: faqsFor(facts) };
}

/* the visitor's region, at render time: the saved region only settles after hydration, like every
   price on the site, so the page renders India first and swaps. Each region is derived once and
   kept, so every section reads the same objects on every render. */
const DATA = new Map<Country, ReturnType<typeof regionData>>();
function useMembership() {
  const { country } = useRegion();
  let data = DATA.get(country);
  if (!data) {
    data = regionData(country);
    DATA.set(country, data);
  }
  return data;
}

function useJoin() {
  const router = useRouter();
  const { user } = useAccount();
  const { country } = useRegion();
  return (planId: MembershipPlanId) => {
    beginNavigation();
    /* a member choosing a membership plan already has one: their account. A member adding a panel plan
       goes through the membership checkout like anyone else (2026-09-23, member homepage) */
    if (user?.member && planFor(country, planId).kind === "membership") {
      router.push("/account");
      return;
    }
    stageMembershipPurchase(planId);
    router.push(membershipCheckoutHref(planId));
  };
}

/* the hero's "What we test" pill: the quiet outline in both phases, glass over the film and white on the card
   (2026-09-17 type pass: the one green control on the page is the Join ring) */
const heroPill = (white: boolean) => `${white ? "btn-secondary" : "btn-secondary-dark"} transition-[background-color,border-color,color] duration-[900ms]`;

/* ---------- Hero ----------
   Reproduces the Aura Urban Retreat hero (auraurbanretreat.com) measured at 1440 x 900:
   full-bleed media; Poppins 200 title at 150px / 118.5px line-height in a centred column
   ranged left, its top 146px down; the 34px subtitle 23px under it; a 150px round link
   inside a hand-drawn 182px ring, centred, 64px off the bottom; a 15px / 16px tagline at
   56px from the left and 26px from the bottom in #f1e9e6. Sizes scale with the viewport
   below 1440px and the header floats over it in its dark state. */
const POPPINS = "[font-family:var(--font-poppins),sans-serif]";

/* how long the white card holds before the clip comes back, and the beat the clip waits before
   it starts (2026-09-15, on request: the poster frame reads for a moment first) */
const HERO_WHITE_HOLD = 6600;
const HERO_VIDEO_DELAY = 1500;
/* the blob pop while the white card is up, scoped to the hero so the hover fill is untouched elsewhere */
const HERO_BLOB_CSS = `
.hero-blob[data-pop="1"] { animation: ring-turn 11s linear infinite reverse, fill-drift 7s ease-in-out infinite, hero-pop 5.4s cubic-bezier(.22,.7,.3,1) .5s both; }
@keyframes hero-pop {
  0%   { scale: 0;    opacity: 0; filter: blur(22px); }
  16%  { scale: 1;    opacity: 1; filter: blur(6px); }
  46%  { scale: 1;    opacity: 1; filter: blur(6px); }
  100% { scale: .12;  opacity: 0; filter: blur(20px); }
}
/* the label turns white under the green fill and returns as it goes */
.hero-join[data-pop="1"] { animation: hero-join-label 5.4s cubic-bezier(.22,.7,.3,1) .5s both; }
@keyframes hero-join-label {
  0%   { color: var(--accentink); }
  14%  { color: #ffffff; }
  62%  { color: #ffffff; }
  100% { color: var(--accentink); }
}
@media (prefers-reduced-motion: reduce) { .hero-blob[data-pop="1"], .hero-join[data-pop="1"] { animation: none; } }
`;

/* `member` (brief 2026-09-23, "Welcome back hero should carry the same video and the same hero viewport
   height"): the same film, white-card phase, sizes and layout; only the words change. The headline greets
   the signed-in member by first name, the subline names the plan they hold, the ring leads to My Health
   and the bottom-left line reads their plan instead of the two prices. */
const HERO_STATS_US = [["150+", "biomarkers"], ["17", "health areas"], ["2", "visits a year"]] as const;

function Hero({ member = false }: { member?: boolean } = {}) {
  const join = useJoin();
  const { user } = useAccount();
  const { country } = useRegion();
  const { headline, heroLine, initial, premium } = useMembership();
  const first = (user?.name ?? "").trim().split(/\s+/)[0];
  const plan = planFor(country, user?.membershipPlan ?? DEFAULT_MEMBERSHIP_PLAN_ID);
  const since = user?.membershipStartedAt ? new Date(user.membershipStartedAt).toLocaleDateString("en-GB", { month: "long", year: "numeric" }) : null;
  const lines: readonly string[] = member ? ["Welcome back,", first ? `${first}.` : "member."] : headline;
  const subline = member ? `Your ${plan.name} is active. Your visits, orders and results are waiting in My Health.` : heroLine;
  const footLine = member ? `${plan.name}${since ? ` · member since ${since}` : ""}.` : country === "USA" ? "150+ biomarkers · 17 categories · 2 included visits a year" : `${initial.name} ${initial.priceLabel} a year. ${premium.label} ${premium.priceLabel}.`;
  const onRing = () => {
    if (!member) return join(country === "USA" ? "premium" : DEFAULT_MEMBERSHIP_PLAN_ID);
    beginNavigation();
    /* "waiting in My Health": the account overview for now (launch bridge), the member app later */
    window.location.assign(MY_HEALTH_HREF);
  };
  /* each region has its own cut of the film; the still below is that clip's own first frame */
  /* USA (user, 13 Nov 2026): the runner film ("use this video ... but mute it"; the file carries no audio
     track at all), looping, with no white-card phase; the runner photo is its poster and the reduced-motion
     still. India keeps its own film and loop. `photoOnly` = the US hero's framing and copy rules. */
  const photoOnly = country === "USA";
  const usClip = "/membership-hero-us-run.mp4";
  /* 13 Nov 2026, later (user: "use this image for home hero"): a daylight photo of a runner in a green jacket
     among blurred runners replaces the film; the film stays in /public, switch this back on to bring it back */
  const usFilm = false;
  /* the still: on desktop the left of the frame, so the runner sits right of the copy (the source is 1456px,
     never scaled up past cover); phone and tablet: the tall cut, centred */
  const usFrame = "object-left max-[900px]:object-[50%_50%]";
  const media = country === "USA"
    ? { clip: "", hevc: "", still: "/membership-hero-us-sprint.jpg", stillMobile: "/membership-hero-us-sprint-mobile.jpg" }
    : { clip: "/membership-hero-in.mp4", hevc: "/membership-hero-in-hevc.mp4", still: "/membership-hero-in.jpg", stillMobile: "/membership-hero-in-mobile.jpg" };
  /* the grade over the footage: the USA cut keeps the reference's, India's is lifted */
  const grade = country === "USA"
    ? { overlay: "linear-gradient(180deg,rgba(0,0,0,.34) 0%,rgba(0,0,0,.08) 45%,rgba(0,0,0,.42) 100%)", filter: undefined }
    : { overlay: "linear-gradient(180deg,rgba(0,0,0,.26) 0%,rgba(0,0,0,.12) 45%,rgba(0,0,0,.34) 100%)", filter: { filter: "brightness(1.12)" } };
  const videoRef = useRef<HTMLVideoElement>(null);
  /* "video" while the clip runs, "white" after it ends: the white card dissolves in, the type and the
     ring turn green and the blob pops once, then the clip restarts and the card dissolves out */
  const [phase, setPhase] = useState<"video" | "white">("video");
  const white = phase === "white";
  /* the clip starts a beat after the hero appears, so the poster frame reads first */
  useEffect(() => {
    if (photoOnly) return;
    const start = window.setTimeout(() => {
      const v = videoRef.current;
      if (v) void v.play().catch(() => {});
    }, HERO_VIDEO_DELAY);
    return () => window.clearTimeout(start);
  }, [media.clip, photoOnly]);
  /* the white card holds, then the clip rewinds and runs again after the same beat */
  useEffect(() => {
    if (!white) return;
    const back = window.setTimeout(() => {
      setPhase("video");
      const v = videoRef.current;
      if (!v) return;
      v.currentTime = 0;
      window.setTimeout(() => void v.play().catch(() => {}), HERO_VIDEO_DELAY);
      /* the still hero simply reappears; its own effect starts the next hold */
    }, HERO_WHITE_HOLD);
    return () => window.clearTimeout(back);
  }, [white]);
  return (
    <section className={`${POPPINS} relative -mt-[4.75rem] flex min-h-[min(100svh,1080px)] flex-col overflow-hidden ${photoOnly ? "bg-[#0b0d0d]" : "bg-[#3f3f3f]"} text-white ${photoOnly ? "max-[900px]:h-[100svh] max-[900px]:min-h-[560px]" : "max-[900px]:min-h-[min(100svh,700px)] max-[640px]:min-h-[min(100svh,640px)]"} max-[600px]:-mt-[4.75rem]`}>
      {/* the client's cinematic clip (a slow push from the model's face into a macro eye) plays behind
          the hero; the photo of the same shot is its poster, so first paint is identical and any
          browser that refuses autoplay or the codec simply keeps the still. Muted, looping, inline. */}
      {!photoOnly && <video
        key={media.clip}
        ref={videoRef}
        poster={media.still}
        muted
        playsInline
        preload="metadata"
        aria-hidden
        onEnded={() => setPhase("white")}
        className="absolute inset-0 h-full w-full object-cover object-[60%_center] motion-reduce:hidden max-[600px]:object-[52%_center]"
        style={grade.filter}
      >
        <source src={media.hevc} type='video/mp4; codecs="hvc1"' />
        <source src={media.clip} type="video/mp4" />
      </video>}
      {/* reduced motion (and the video's own failure state) keeps the still frame */}
      {/* USA phones and portrait tablets get their own tall (9:16) cut of the photo (Nano Banana Pro recompose,
          user 13 Nov 2026: "for mobile ... resize and place again"), sky above her for the headline */}
      <picture>
        {photoOnly && <source media="(max-width: 900px)" srcSet="/membership-hero-us-sprint-tall.jpg" />}
        <img
          src={media.still}
          srcSet={`${media.stillMobile} ${photoOnly ? 1100 : 1280}w, ${media.still} ${photoOnly ? 1456 : 1920}w`}
          sizes="100vw"
          alt=""
          fetchPriority={photoOnly ? "high" : undefined}
          className={`absolute inset-0 h-full w-full object-cover ${photoOnly ? usFrame : "-z-[1] object-[60%_center] max-[600px]:object-[52%_center]"}`}
          style={grade.filter}
        />
      </picture>
      {/* the tall cut is pale at the top: a deeper grade there keeps the white headline legible */}
      {photoOnly && <div aria-hidden className="absolute inset-0 hidden bg-[linear-gradient(180deg,rgba(10,14,12,.55)_0%,rgba(10,14,12,.3)_34%,rgba(10,14,12,0)_52%,rgba(10,14,12,0)_70%,rgba(10,14,12,.45)_100%)] max-[900px]:block" />}
      {photoOnly && usFilm && (
        <video
          src={usClip}
          poster={media.still}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden
          className="absolute inset-0 h-full w-full object-cover object-[55%_center] motion-reduce:hidden max-[900px]:top-[max(23svh,200px)] max-[900px]:object-[60%_top] max-[900px]:[mask-image:linear-gradient(180deg,transparent_0%,#000_14%)]"
        />
      )}
      {/* the reference footage is naturally dark; a light grade keeps the thin type legible on the photo.
          It fades out with the footage when the white card comes up. India's cut runs brighter (user,
          2026-09-17: "make indian hero video little bright"): a lighter grade plus a small brightness lift. */}
      <div
        aria-hidden
        className={`absolute inset-0 transition-opacity duration-[900ms] ease-[cubic-bezier(.22,.7,.3,1)] motion-reduce:transition-none ${white ? "opacity-0" : "opacity-100"}`}
        style={{ backgroundImage: grade.overlay }}
      />
      {photoOnly && <div aria-hidden className="absolute inset-0 bg-[linear-gradient(90deg,rgba(10,14,12,.58)_0%,rgba(10,14,12,.36)_32%,rgba(10,14,12,.08)_55%,transparent_68%)] max-[900px]:hidden" />}
      <style>{HERO_BLOB_CSS}</style>
      {/* the white card the clip dissolves into */}
      <div
        aria-hidden
        className={`absolute inset-0 bg-[#fbfcf8] transition-opacity duration-[900ms] ease-[cubic-bezier(.22,.7,.3,1)] motion-reduce:transition-none ${white ? "opacity-100" : "opacity-0"}`}
      />

      {/* One flex column: the title block sits at the top, the join ring is pushed to the bottom, so the
          two can never overlap; type, gaps and the ring all scale with the shorter axis (svh as well as
          vw) so the whole hero fits one viewport on any device. At 1440x900 every value resolves to
          the reference's pixel sizes. If a viewport is too short even so, the section grows rather
          than clipping. */}
      <div className="relative flex flex-1 flex-col items-center">
        {/* title + subtitle: one column as wide as the longest line, centred, text ranged left */}
        <div className={`mt-[max(5.75rem,16.2svh)] w-max max-w-[92vw] ${photoOnly ? "ml-[max(var(--gutter),calc((100vw-var(--page-max))/2+var(--gutter)))] self-start" : "self-center"} pb-[min(40px,4svh)] max-[900px]:ml-[var(--gutter)] max-[900px]:mt-[clamp(5.75rem,15svh,9rem)] max-[900px]:self-start [@media(max-height:430px)]:mt-[max(5.5rem,14svh)]`}>
          <h1 className={`whitespace-nowrap ${photoOnly ? "text-[clamp(30px,min(5.4vw,11svh),78px)] max-[600px]:text-[clamp(28px,min(7.8vw,10.5svh),78px)]" : "text-[clamp(34px,min(6.4vw,13svh),92px)] max-[600px]:text-[clamp(30px,min(8.6vw,12svh),92px)]"} t-h1 transition-colors duration-[900ms] [@media(max-height:430px)]:text-[clamp(28px,min(6.4vw,11svh),92px)] ${white ? "text-accentink" : "text-white"}`}>
            {lines.map((line, i) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </h1>
          <p className={`mt-[min(23px,2.6svh)] ${photoOnly ? "text-[clamp(16px,min(1.7vw,2.8svh),24px)]" : "text-[clamp(18px,min(2.1vw,3.4svh),30px)]"} font-normal leading-[1.2] tracking-normal transition-colors duration-[900ms] max-[600px]:max-w-[84vw] max-[600px]:leading-[1.2] ${white ? "text-emerald" : "text-white"}`}>{subline}</p>
          <a href={country === "USA" ? "#plans" : "#what-we-test"} className={`${heroPill(white)} mt-[min(28px,3svh)] hidden max-[640px]:inline-flex ${photoOnly ? "[@media(max-height:700px)]:!hidden" : ""}`}>
            {country === "USA" ? "See membership" : "What we test"} <span aria-hidden>→</span>
          </a>
        </div>

        {/* the join circle: an uneven ring that turns slowly and rounds into a true circle on hover;
            --ring is the outer ring's diameter, the button and the hover fill are fractions of it */}
        <button
          type="button"
          onClick={onRing}
          className={`group relative mt-auto mb-[min(80px,9svh)] grid h-[calc(var(--ring)*.824)] w-[calc(var(--ring)*.824)] place-items-center text-[14px] font-medium uppercase tracking-[.14em] transition-colors duration-[900ms] [--ring:min(182px,22svh)] ${white ? "text-accentink" : "text-white"}` + "  max-[600px]:mb-[min(96px,13svh)] max-[600px]:[--ring:min(146px,20svh)] [@media(max-height:430px)]:mb-[min(80px,8svh)] [@media(max-height:430px)]:[--ring:min(182px,20svh)]"}
        >
          <span
            aria-hidden
            className={`absolute left-1/2 top-1/2 h-[var(--ring)] w-[var(--ring)] -translate-x-1/2 -translate-y-1/2 border transition-colors duration-[900ms] ${white ? "border-brand" : "border-white"} [border-radius:72.6836%_62.2783%_55.6963%_60.3418%] [animation:ring-turn_14s_linear_infinite] [transition:border-radius_.7s_cubic-bezier(.22,.7,.3,1)] group-hover:[border-radius:50%] motion-reduce:[animation:none]`}
          />
          {/* on hover a soft green blob grows from the centre until it fills the ring: it keeps an
              uneven outline, turns and drifts slowly, and starts heavily blurred before sharpening */}
          <span
            aria-hidden
            data-pop={white ? "1" : "0"}
            className="hero-blob pointer-events-none absolute left-1/2 top-1/2 h-[calc(var(--ring)*.945)] w-[calc(var(--ring)*.945)] -translate-x-1/2 -translate-y-1/2 scale-0 opacity-0 blur-[22px] [border-radius:62%_70%_58%_66%/64%_58%_68%_60%] [animation:ring-turn_11s_linear_infinite_reverse,fill-drift_7s_ease-in-out_infinite] [background:radial-gradient(circle,rgba(53,179,74,.96)_0%,rgba(53,179,74,.92)_48%,rgba(53,179,74,.7)_74%,rgba(53,179,74,.25)_92%,rgba(53,179,74,0)_100%)] [transition:scale_1.1s_cubic-bezier(.22,.7,.3,1),opacity_.5s_ease,filter_1.6s_ease] group-hover:scale-100 group-hover:opacity-100 group-hover:blur-[6px] motion-reduce:[animation:none]"
          />
          <span data-pop={white ? "1" : "0"} className="hero-join relative z-[1]">{member ? "My Health" : country === "USA" ? <>Join<br />membership</> : "Join"}</span>
        </button>
      </div>

      {/* the two small lines along the bottom edge; they hug the corners, clear of the centred ring */}
      {photoOnly && !member ? (
        /* USA (user, 13 Nov 2026): the facts as a stat trio, a number over a short label, hairlines between */
        <dl className="absolute bottom-[26px] left-[max(var(--gutter),calc((100vw-var(--page-max))/2+var(--gutter)))] flex text-white [text-shadow:0_1px_2px_rgba(0,0,0,.35)] max-[900px]:left-[var(--gutter)] max-[600px]:bottom-[22px]">
          {HERO_STATS_US.map(([value, label], i) => (
            <div key={label} className={`flex flex-col-reverse ${i ? "ml-6 border-l border-white/25 pl-6 max-[600px]:ml-4 max-[600px]:pl-4" : ""}`}>
              <dt className="mt-1 text-[13px] font-medium leading-[1.3] text-white/75">{label}</dt>
              <dd className="text-[28px] font-medium leading-none tracking-[-.02em] max-[600px]:text-[24px]">{value}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className={`absolute bottom-[26px] left-[var(--gutter)] max-w-[260px] text-[15px] font-medium leading-[1.3] transition-colors duration-[900ms] max-[600px]:max-w-[86vw] ${white ? "text-emerald" : "text-white [text-shadow:0_1px_2px_rgba(0,0,0,.35)]"}`}>
          {footLine}
        </p>
      )}
      <a href={country === "USA" ? "#plans" : "#what-we-test"} className={`${heroPill(white)} absolute bottom-[22px] right-[var(--gutter)] inline-flex max-[640px]:hidden`}>
        {country === "USA" ? "See membership" : "What we test"} <span aria-hidden>→</span>
      </a>
    </section>
  );
}

/* the four cards under the hero, the client's copy verbatim (2026-09-16, "change these content are
   four cards info under the hero section for membership in home"): a health-area eyebrow, the
   headline, the body and an "In My Health" line. The brief's India wording (reports, meals and
   medicines) where it differs from the USA's. Pictures: the blood
   draw for chronic-disease risk, the 3D figure with its data cards for athletic performance ("scored
   across your body's systems"), the family photo from the Sep 8 home hero for fertility, and the
   meal for nutrition and medication. */
const includedFor = (f: SheetFacts) => [
  {
    kind: "chronic",
    eyebrow: "Chronic disease risk",
    title: "The diseases that build quietly for years.",
    body: "Heart disease, diabetes, certain cancers, the ones that don't announce themselves until it's already late. Your genes hint at that risk decades before a symptom ever would.",
    myHealth: f.country === "India" ? "Watch your risk markers over time, tracked report after report, not told to you once and forgotten." : "Watch your risk markers over time, tracked test after test, not told to you once and forgotten.",
    image: "/membership-biomarkers.jpg",
    position: "object-[74%_center]",
  },
  {
    kind: "athletic",
    eyebrow: "Athletic performance",
    title: "Tired after cardio. Stuck on strength. There's a reason.",
    body: "If aerobic training leaves you wiped out, or heavy lifting never builds the way it should, your genes may explain why. Recovery, endurance, and injury risk, decoded.",
    myHealth: "See it scored across your body's systems, mapped and tracked as your training actually changes.",
    image: "",
    position: "",
    model: true,
  },
  {
    kind: "fertility",
    eyebrow: "Fertility",
    title: "Before you start a family, know what you're carrying.",
    body: "Many people carry a gene for a condition they'll never have themselves, but could still pass on. One test tells you and your partner, before it becomes a harder question later.",
    myHealth: f.country === "India" ? "One shared account for both of you, reports side by side, not two separate logins to compare." : "One shared account for both of you, results side by side, not two separate logins to compare.",
    image: "/happyfam.webp",
    position: "object-[center_30%]",
  },
  {
    kind: "nutrition",
    eyebrow: "Nutrition and medication",
    title: "Food and medicine don't work the same for everyone. Here's why.",
    body: f.country === "India"
      ? "Your genes decide how your body processes what goes into it, from the meal on your plate to the medicine in your hand. Nutrigenomics shows what to eat. MedMatch shows what to take. Same biology, two different answers."
      : "Your genes decide how your body processes what goes into it, from the carbs on your plate to the prescription in your hand. Nutrigenomics shows what to eat. MedMatch shows what to take. Same biology, two different answers.",
    myHealth: f.country === "India" ? "Meals and medicines both checked against your reports, logged and flagged in one place, not guessed at separately." : "Meals and medications both checked against your results, logged and flagged in one place, not guessed at separately.",
    image: "/membership-protocol.jpg",
    position: "object-[46%_center]",
  },
] as const;
/* the four use cases as one section with four tabs and the My Health screen for each (Joey's notes,
   2026-10-19): the cards' headline and My Health line per case, the region's Initial price on Join */
function UseCasesSection() {
  const join = useJoin();
  const { country } = useRegion();
  const { included, initial } = useMembership();
  return <MyHealthUseCases cases={included} joinPrice={initial.priceLabel} onJoin={() => join(country === "USA" ? "premium" : DEFAULT_MEMBERSHIP_PLAN_ID)} india={country === "India"} />;
}

/* ---------- Plans ----------
   Laid out like the Vessel pricing panel the user supplied: a full-bleed photo with the headline
   top-left and the sheet's facts plus the Premium year's milestones top-right (labelled, as the two
   testing visits are Premium's alone), and along the bottom the region's plans as separate glass
   cards floating over the photo (2026-09-15: "make those white cards as glass blur background"):
   each a rounded, white-tinted, heavily blurred panel with a white hairline edge and ink type
   carrying the plan name, its kind, the big price with the region's currency sign raised beside it
   and a per-period note,
   a hairline, the sheet's bullets and the Choose button. Three across, two under 1100px, stacked
   under 761px, with a gap between them; the sheet's small print runs as one white line under the
   grid. The Premium card, the sheet's dark card, is the same glass in the deep green the home cards
   use. The tints are set so ink and ink-2 type clear 4.5:1 over the blurred photo behind every card (measured
   with the glyphs hidden, see the log in the session), and the light green grade over the photo
   plus a soft text shadow keep the white type above the cards and the footnote legible.
   The whole card is the plan's details control: hovering lifts and brightens it, and a click or
   Enter/Space anywhere on it (except the Choose button, which stages the plan and goes to
   checkout) opens the plan in the Explore Tests style side drawer; the round arrow by the name,
   revealed on hover, does the same. */
/* the Premium Membership year: joining, then its two testing visits. The sub-label under each visit
   is the sheet's own marker count for the region ("100+ biomarkers", "100+ parameters"). */
const milestonesFor = (f: SheetFacts) => [
  { title: "Join today", sub: "Membership starts" },
  /* India's visits differ from 22 Oct: the full check, then the risk tests My Health picks */
  { title: "Testing visit 1", sub: f.country === "India" ? "100+ biomarkers" : f.markersOnly },
  { title: "Testing visit 2", sub: f.country === "India" ? "My Health risk tests" : "Full panel again, 3-6 months later" },
] as const;
/* when each marker pops, in seconds after the line starts drawing: the rule reaches a third of
   its length at about these points on its ease, so the markers appear as the line arrives */
const MILESTONE_DELAYS = [0.15, 0.55, 0.95] as const;
/* The year bar's motion (2026-09-15, "animate The Premium Membership year bar"), all in CSS so
   the reduced-motion state is simply the settled one. Scoped by the data attribute so nothing here
   leaks; `data-run` flips to 1 once the bar is in view (framer-motion useInView, once, -10%):
   the rule draws left to right over 1.1s, each marker pops in with a small overshoot as the line
   reaches it (delay in --d on its item) and its label rises 8px right after; then a 90px bright
   segment travels the rule every 4s, fading out as it reaches the end. */
const YEAR_BAR_CSS = `
[data-premium-year] .py-rule{transform:scaleX(0);transform-origin:left center}
[data-premium-year][data-run="1"] .py-rule{animation:py-draw 1.1s cubic-bezier(.22,1,.36,1) forwards}
[data-premium-year] .py-mark{transform:scale(0)}
[data-premium-year][data-run="1"] .py-mark{animation:py-pop .6s cubic-bezier(.34,1.56,.64,1) forwards;animation-delay:var(--d)}
[data-premium-year] .py-label{opacity:0;transform:translateY(8px)}
[data-premium-year][data-run="1"] .py-label{animation:py-rise .6s cubic-bezier(.22,1,.36,1) forwards;animation-delay:calc(var(--d) + .14s)}
[data-premium-year] .py-glow{left:-90px;opacity:0;background:linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,.95) 50%,rgba(255,255,255,0))}
[data-premium-year][data-run="1"] .py-glow{animation:py-travel 4s cubic-bezier(.45,.05,.55,.95) 1.4s infinite}
@keyframes py-draw{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@keyframes py-pop{from{transform:scale(0)}to{transform:scale(1)}}
@keyframes py-rise{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
@keyframes py-travel{0%{left:-90px;opacity:0}10%{opacity:.9}72%{opacity:.9}100%{left:100%;opacity:0}}
@media (prefers-reduced-motion: reduce){
[data-premium-year][data-run] .py-rule,[data-premium-year][data-run] .py-mark{animation:none;transform:none}
[data-premium-year][data-run] .py-label{animation:none;opacity:1;transform:none}
[data-premium-year][data-run] .py-glow{display:none}
}`;

function PremiumYearTimeline() {
  const { milestones } = useMembership();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10%" });
  return (
    <div ref={ref} data-premium-year data-run={inView ? "1" : "0"} className="relative mt-5">
      <style>{YEAR_BAR_CSS}</style>
      {/* the rule and the light that runs along it, clipped to the bar's width; the markers below paint over both */}
      <span aria-hidden className="absolute left-0 right-0 top-[5px] h-[5px] overflow-hidden">
        <span className="py-rule absolute left-0 right-0 top-[2px] h-px bg-[#123527]/30" />
        <span className="py-glow absolute top-[1px] h-[3px] w-[90px] rounded-full" />
      </span>
      <ol className="relative grid grid-cols-3">
        {milestones.map((m, i) => (
          <li key={m.title} className="relative pr-3 pt-9" style={{ ["--d" as string]: `${MILESTONE_DELAYS[i]}s` }}>
            {i === 0 ? (
              <span aria-hidden className="py-mark absolute left-0 top-0 h-[15px] w-[15px] rotate-45 bg-[#123527]" />
            ) : (
              <span aria-hidden className="py-mark absolute left-0 top-[3px] h-[9px] w-[9px] rounded-full border border-[#123527] bg-[#f2f6ef]" />
            )}
            <div className="py-label">
              <p className="t-label">{m.title}</p>
              <p className="mt-1 t-secondary">{m.sub}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
/* one glass card: the surface, its edge, the 220ms lift on hover, and the focus ring for keyboard
   users; the light and dark (Premium) tints, each with its own shadow, follow */
const PLAN_CARD =
  "group relative flex cursor-pointer select-none flex-col rounded-[28px] border backdrop-blur-2xl backdrop-saturate-[1.25] " +
  "transition-[transform,background-color,border-color,box-shadow] duration-[220ms] ease-[cubic-bezier(.22,.7,.3,1)] hover:-translate-y-1 " +
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-[#f2f6ef] motion-reduce:transition-none motion-reduce:hover:translate-y-0";
/* white glass at 74% (2026-09-15, "make those plans card bit lighter, currently looks dull"): the
   photo still reads through the blur, a crisp one-pixel highlight along the top edge lifts the card
   off the photo, and hover takes it to 88%. Ink and ink-2 both clear 4.5:1 over the darkest patch
   behind any card (measured with the glyphs hidden, see the session log). */
const PLAN_CARD_LIGHT =
  "border-white/90 bg-white/[.82] text-ink shadow-[inset_0_1px_0_rgba(255,255,255,.9),0_24px_60px_-40px_rgba(10,23,18,.3)] " +
  "hover:border-white hover:bg-white hover:shadow-[inset_0_1px_0_#fff,0_34px_70px_-36px_rgba(10,23,18,.4)]";
/* the Premium card: the deep green at 90%, with a soft radial highlight from its top-left corner
   (a background-image over the colour) so the glass does not read flat, and a faint top edge */
const PLAN_CARD_DARK =
  "border-white/25 bg-[#123527]/[.9] bg-[radial-gradient(120%_90%_at_0%_0%,rgba(255,255,255,.1),rgba(255,255,255,0)_62%)] text-white shadow-[inset_0_1px_0_rgba(255,255,255,.22),0_24px_60px_-40px_rgba(10,23,18,.55)] " +
  "hover:border-white/40 hover:bg-[#123527]/[.95] hover:shadow-[inset_0_1px_0_rgba(255,255,255,.3),0_34px_70px_-36px_rgba(10,23,18,.6)]";

/* `member`: the signed-in member's homepage (brief 2026-09-23) shows only the panel plans, as additions to
   the membership they already hold: no Initial or Premium card, no Premium-year timeline, "Add panel" for Choose */
function PlansSection({ member = false }: { member?: boolean } = {}) {
  const join = useJoin();
  const { sheet, plans: allPlans, premium, country } = useMembership();
  const plans = member ? allPlans.filter((p) => p.kind === "panel") : allPlans;
  const cta = member ? "Add panel" : "Choose";
  /* the drawer keeps the last opened plan while it slides out, so it does not empty mid-animation */
  const [drawerPlan, setDrawerPlan] = useState<MembershipPlanDef | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const router = useRouter();
  /* USA (Charan via Chaitanya, 9 Nov 2026): no side drawer. The membership opens its own page,
     /what-we-test; a panel opens its product page. India keeps the drawer. */
  const openPlan = (plan: MembershipPlanDef) => {
    if (country === "USA") {
      beginNavigation();
      if (plan.kind === "panel") window.location.assign(plan.knowMore.href);
      else router.push("/what-we-test");
      return;
    }
    setDrawerPlan(plan);
    setDrawerOpen(true);
  };
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);
  /* an older USA search link (/?biomarker=<n>#plans) carries on to that test on /what-we-test */
  useEffect(() => {
    if (country !== "USA") return;
    const n = new URLSearchParams(window.location.search).get("biomarker");
    if (n) router.replace(`/what-we-test?biomarker=${encodeURIComponent(n)}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [country]);
  /* Enter or Space on the card itself opens the plan; keys pressed on the Choose button inside
     it belong to the button (its own click follows), so they are left alone */
  const onCardKey = (e: ReactKeyboardEvent<HTMLDivElement>, plan: MembershipPlanDef) => {
    if (e.target !== e.currentTarget) return;
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    openPlan(plan);
  };

  return (
    <>
      {/* no photo behind the plans: the cards read on a quiet sage ground (2026-09-15, on request) */}
      <section id="plans" className={`${POPPINS} relative flex scroll-mt-[96px] flex-col overflow-hidden bg-[#f2f6ef] text-ink`}>

        <Wrap className="relative flex w-full flex-1 flex-col py-[var(--section-y)]">
          {/* headline left, stat + timeline right; a soft shadow steadies the thin white type where the
              photo is brightest (the model's face under the headline at 1440) */}
          <div className="grid grid-cols-[1fr_1.1fr] items-start gap-12 max-[900px]:grid-cols-1 max-[900px]:gap-10">
            <h2 className="max-w-[440px] t-h2">
              {member ? "Add a panel." : sheet.title}
            </h2>
            <div className="pt-2 max-[900px]:pt-0">
              {member ? (
                <p className="t-h3">{country === "USA" ? "Explore specialist panels alongside your membership." : "Every panel runs on the membership you already hold."}</p>
              ) : (
                <>
                  <p className="t-h3">{sheet.subtitle}</p>
                  {/* the brief's USA subline already says it; India's ("Family benefits. Personal testing.") gets the list */}
                  {!/^Every plan includes/.test(sheet.subtitle) && (
                    <p className="mt-4 max-w-[560px] t-body">
                      {sheet.includedLabel}: {andList(sheet.included.map((b) => lcFirst(b.text)))}.
                    </p>
                  )}
                  {/* USA: no kicker over the timeline (house rule, no eyebrow labels) */}
                  {country === "USA" ? <div className="mt-10" /> : <p className="mt-10 t-eyebrow">The {premium.name} year</p>}
                  <PremiumYearTimeline />
                </>
              )}
            </div>
          </div>

          {/* the region's glass cards, then the sheet's small print */}
          <div className="pt-[var(--head-gap)]">
            {/* three across when the sheet lists plans in threes (the USA sells six); a sheet of four (India's
                plans and panels) runs as one row of four from 1200px (user, 2026-09-17: "bring all four plan and
                panels cards in a single row"), two by two below that, one on phones. Four across means a narrower
                card, so those get a tighter padding and the smaller price size. */}
            <div className={`grid ${plans.length % 3 === 0 || plans.length === 5 ? "grid-cols-3" : plans.length === 4 ? "grid-cols-4 max-[1200px]:grid-cols-2" : "grid-cols-2"} gap-[var(--grid-gap)] max-[1100px]:grid-cols-2 max-[761px]:grid-cols-1`}>
              {plans.map((plan) => {
                const dark = plan.highlight;
                const four = plans.length === 4;
                /* the sheet's own price string, split so the region's currency sign rides small and raised */
                const { symbol, amount } = splitPrice(plan.priceLabel);
                return (
                  <div
                    key={plan.id}
                    data-plan-cell={plan.id}
                    role="button"
                    tabIndex={0}
                    aria-label={`${plan.name} plan details`}
                    onClick={() => openPlan(plan)}
                    onKeyDown={(e) => onCardKey(e, plan)}
                    className={`${PLAN_CARD} overflow-hidden p-[var(--card-pad)] ${dark ? PLAN_CARD_DARK : PLAN_CARD_LIGHT}`}
                  >
                    {/* the plan photo (brief 2026-09-23, "images in each membership cards"): edge to edge
                        above the name, 3:2, with the card's own top radius; the details arrow moves down to
                        sit by the name. A soft fade at the photo's foot settles it onto the light or dark card. */}
                    <div className="relative -mx-[var(--card-pad)] -mt-[var(--card-pad)] aspect-[3/2] overflow-hidden">
                      <img src={plan.image} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-[600ms] ease-[cubic-bezier(.22,.7,.3,1)] group-hover:scale-[1.03] motion-reduce:transition-none" />
                      <span aria-hidden className={`pointer-events-none absolute inset-x-0 bottom-0 h-16 ${dark ? "bg-gradient-to-t from-[#123527]/90 to-transparent" : "bg-gradient-to-t from-white/70 to-transparent"}`} />
                    </div>
                    {/* the details arrow sits by the plan name (its own relative row, so it follows the photo
                        whatever the card width): the Choose button owns the card's foot */}
                    <div className="relative mt-6">
                      <PlanDetailsButton onClick={() => openPlan(plan)} dark={dark} className="bottom-auto! right-0! top-0!" />
                      <p className={`pr-14 t-title-lg ${dark ? "text-white" : ""}`}>{plan.name}</p>
                    </div>
                    <p className={`mt-2 t-secondary ${dark ? "text-white/90" : ""}`}>{country === "USA" && plan.kind === "panel" ? "Specialist panel" : KIND_LABEL[plan.kind]}</p>
                    <p className="mt-8 flex flex-wrap items-start leading-none">
                      <span className="mr-1 mt-2 text-[20px] font-medium">{symbol}</span>
                      <span className={`t-price ${dark ? "text-white" : ""} ${four ? "text-[clamp(38px,2.9vw,44px)] max-[1200px]:text-[clamp(44px,3.6vw,56px)]" : "text-[clamp(44px,3.6vw,56px)]"}`}>{amount}</span>
                      {plan.cadence && <span className={`ml-2 self-end whitespace-nowrap pb-1 t-secondary ${dark ? "text-white/90" : ""}`}>/ {plan.cadence}</span>}
                      {plan.listPriceLabel && <s className={`ml-3 self-end pb-1 t-secondary ${dark ? "text-white/70" : "text-ink-2"}`}><span className="sr-only">Was </span>{plan.listPriceLabel}</s>}
                    </p>
                    {plan.reportTime && <span className={`mt-3 inline-flex w-fit rounded-full px-2.5 py-1 t-chip ${dark ? "bg-white/[.12] text-white/90" : "bg-brand/12 text-accentink"}`}>{plan.reportTime}</span>}
                    {/* the brief's tagline and description live in the plan drawer only (2026-09-16, "remove these
                        info all plan cards, inside drawer keep") */}
                    <span aria-hidden className={`mt-8 block h-px w-full ${dark ? "bg-white/25" : "bg-[#123527]/[.16]"}`} />
                    <ul className="mt-6 grid gap-3">
                      {plan.points.map((pt) => (
                        <li key={pt} className={`flex items-start gap-3 t-secondary ${dark ? "text-white/90" : ""}`}>
                          <span aria-hidden className={`mt-[9px] h-1 w-1 shrink-0 rounded-full ${dark ? "bg-white/80" : "bg-ink-2"}`} />{pt}
                        </li>
                      ))}
                    </ul>
                    {/* client feedback (2026-09-24): the drawer's "Know more" link on the card itself as well. The
                        click stops here so it navigates instead of opening the drawer */}
                    <a
                      href={plan.knowMore.href}
                      onClick={(e) => { e.stopPropagation(); if (plan.knowMore.href === "#plan-details") { e.preventDefault(); openPlan(plan); } }}
                      data-know-more
                      className={`group/km mt-5 inline-flex items-center gap-1.5 self-start t-label font-semibold underline underline-offset-[5px] transition-colors ${dark ? "text-white decoration-white/40 hover:decoration-white" : "text-[#15692F] decoration-[#15692F]/30 hover:decoration-[#15692F]"}`}
                    >
                      {plan.knowMore.label}
                      <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover/km:translate-x-0.5" />
                    </a>
                    {/* pushed to the card's foot so the buttons of one row line up. The click stops here:
                        Choose stages the plan and leaves for checkout, it must not also open the drawer */}
                    <div className="mt-auto pt-10">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (country === "USA" && plan.kind === "panel") window.location.assign(plan.knowMore.href);
                          else join(plan.id);
                        }}
                        aria-label={country === "USA" ? (plan.kind === "membership" ? "Join membership" : `Explore ${plan.name}`) : `${cta} ${plan.name}`}
                        className={`${dark ? "btn-secondary-dark" : "btn-secondary"} h-14 w-full`}
                      >
                        {country === "USA" ? (plan.kind === "membership" ? "Join membership" : "Explore panel") : cta}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
            <p className="mt-6 t-caption">{sheet.footnotes.join(" ")}</p>
          </div>
        </Wrap>
      </section>
      <PlanDrawer plan={drawerPlan} sheet={sheet} open={drawerOpen} onClose={closeDrawer} onJoin={(p) => country === "USA" && p.kind === "panel" ? window.location.assign(p.knowMore.href) : join(p.id)} joinLabel={country === "USA" ? (drawerPlan?.kind === "panel" ? "Explore panel" : "Join membership") : cta} />
    </>
  );
}

/* ---------- What we test ----------
   The brief gives both regions the same section: the three figures, the two examples, Basic Health
   Screen and the eighteen health areas with their gene and blood-test counts (2026-09-16, "make
   corrections according to the content md"). The catalog-category grid India showed before is gone;
   UsaTestPackages reads the region for pricing and the cart. */
function WhatWeTestSection() {
  return <UsaTestPackages />;
}

/* ---------- FAQ ----------
   India: the brief's five questions, verbatim (2026-09-16). USA: the eight homepage questions from the
   SEO FAQ sheet (2026-09-23), which also serve as the General topic on /faqs. */

const faqsFor = (f: SheetFacts): readonly HomeFaqItem[] =>
  f.country === "USA"
    ? HOME_FAQS_US // the SEO sheet's eight homepage questions (2026-09-23)
    : [
        { q: "What does the health membership include?", a: "My Health access, 10% off tests for the whole family, and a genetic counsellor consultation for specialized packages." },
        { q: "How much does it cost?", a: "Initial Membership is ₹999. Premium is ₹4,999. DNA Decoder, MedMatch and Nutrigenomics are ₹49,999, ₹24,999 and ₹16,999, each with a year of membership included." },
        { q: "How do the two testing visits work?", a: "Premium members get two visits a year, both for the same person. Visit 1 is a comprehensive health check of 100+ biomarkers. Visit 2 covers the risk biomarkers My Health predicts, up to ₹1,000, or the Yoda Suraksha Package if no risk is found." },
        { q: "Will I get my reports on WhatsApp?", a: "Yes. Reports arrive on WhatsApp and in your account, and My Health is where they become something you can actually explore." },
        { q: "Can I consult a doctor?", a: "Yes. Choose Consult a doctor to search by specialty or concern and book a consultation. You can choose relevant My Health reports to share during booking." },
        { q: "Can I order medicines?", a: "Open Medicines to browse the catalogue or start with a prescription. Medicines that require a prescription need one before checkout." },
        { q: "How do I join?", a: "Choose a plan and join in a few minutes. No lab visit required to get started." },
      ];

/* the floating header's clearance when a hash lands on a section without its own scroll-mt (matches the plans' scroll-mt-[96px]) */
const HASH_HEADER_OFFSET = 96;

/* `pathways` / `beforeFaq`: sections a route places after What we test (the home puts Our care pathways there, with
   the shared-benefits cards right after it) and ahead of the FAQ (the home puts How it works there) */
/* the visitor hero with this region's plan prices; "Join from" joins the default plan, as the film hero's ring did */
/* the stage photo: a wide pale sky with her small on the right, in a casual ivory overshirt (Nano Banana Pro, 19 Oct,
   from the user's reference; originals in 05_Assets/Site images/Home hero - sky - 2026-10-19). faceX is where her face
   sits across the frame, so the hero can keep it clear of the words and the walls */
/* Joey's V2 notes (21 Oct): the person bigger, warmer, clearly Indian, behind the graph with the genes and blood
   flowing through her; the user picked a light, airy photo of an Indian woman by a window at home, centred. Kept: the
   sky photo /home-hero-sky.jpg and the first try /home-hero-in.jpg */
const HERO_PHOTO: HeroPhoto = { src: "/home-hero-window.jpg", frost: "/home-hero-window-frost.jpg", aspect: 2752 / 1536, faceX: 0.5, head: [0.339, 0.557] };
function VisitorHero() {
  const join = useJoin();
  const { initial, premium } = useMembership();
  return <GenesBloodHero initialPrice={initial.priceLabel} premiumPrice={premium.priceLabel} onJoin={() => join(DEFAULT_MEMBERSHIP_PLAN_ID)} photo={HERO_PHOTO} />;
}

export function MembershipPage({ afterHero, afterMemberships, pathways, beforeFaq }: { afterHero?: ReactNode; afterMemberships?: ReactNode; pathways?: ReactNode; beforeFaq?: ReactNode } = {}) {
  const { faqs, country } = useMembership();
  /* members get the greeting instead of the sales hero and the shared-benefits section, and only the
     panel plans (brief 2026-09-23). The account hydrates from localStorage after mount, so the first
     paint is the visitor page for everyone; it switches once the stored member is known. */
  const { user, hydrated } = useAccount();
  const member = hydrated && !!user?.member;
  /* A hash link (/#plans, /#explore-testing, /#how-it-works, /#faqs, /membership#what-we-test) arrives
     before this chunk exists, so the browser's own jump finds nothing: line the section up here instead,
     once on mount and again after 300ms when the layout has settled, clear of the floating header. A
     section with its own scroll-mt lands through scrollIntoView; the rest take the header's clearance.
     The sections after the plans (beforeFaq) arrive in their own chunks, so the search keeps going a
     little longer for one that is not there yet. */
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id) return;
    let tries = 0;
    let t = 0;
    const land = () => {
      const el = document.getElementById(id);
      if (el) {
        if (parseFloat(getComputedStyle(el).scrollMarginTop) > 0) el.scrollIntoView({ block: "start" });
        else window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - HASH_HEADER_OFFSET });
      }
      if ((tries++ < 1 || !el) && tries < 8) t = window.setTimeout(land, 300);
    };
    land();
    return () => window.clearTimeout(t);
  }, []);

  return (
    <>
      {/* USA (6 Nov): restore the original woman-to-eye zoom film and its existing hero treatment.
          India keeps the current visitor hero; signed-in members keep their existing greeting. */}
      {country === "USA" || member ? <Hero member={member} /> : <VisitorHero />}
      {afterHero}
      {/* order (user, 16 Oct): the plans straight after the hero, What we test right under them; the shared-benefits
          cards (chronic disease risk and the other three) move down, after Our care pathways. The "Why blood and genes
          together" section is off the page (same day): the hero tells that story now. BloodGenesSection.tsx and its
          video stay in the code for a way back. */}
      <PlansSection member={member} />
      {afterMemberships}
      {/* USA (user, 6 Nov 2026): no "What we test" category cards; every category and test lives on
          /what-we-test since 9 Nov (it replaced the membership card's drawer) */}
      {country !== "USA" && <WhatWeTestSection />}
      {pathways}
      {!member && <UseCasesSection />}
      {beforeFaq}
      <HomeFaq items={faqs} moreHref="/faqs" compact />
    </>
  );
}
