"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Reveal from "../Reveal";
import { useRouter } from "next/navigation";
import { useAccount } from "@/context/account.context";
import { USA_MEMBERSHIP_PLANS, membershipCheckoutHref, stageMembershipPurchase } from "@/lib/membership";
import { beginNavigation } from "@/lib/route-loader-boot";
import { USA_PANEL, panelSlug, type UsaPanelCategory } from "@/lib/usa-membership-panel";
import Link from "next/link";
import { Wrap } from "../Shared";
import { ArrowRight, Close, Search } from "../ui";
import { BiomarkerDetail } from "./BiomarkerRow";
import { BottomSheet } from "./BottomSheet";
import styles from "./WhatWeTest.module.css";
import { WhatWeTestExplorer } from "./WhatWeTestExplorer";
import MaterialIcon from "../../yodaara/MaterialIcon";
import { HomeFaq, type HomeFaqItem } from "../HomeFaq";

/* ============================================================
   What we test (/what-we-test, USA only). Charan, via Chaitanya (9 Nov 2026): the membership details
   move out of the plan card's side drawer onto a page of their own, the way Function Health shows its
   panel. Only the idea is borrowed (one page, search, every category in turn); the layout and words are
   ours. A hero with the offer, then a sticky index of the 17 categories beside the biomarker dropdowns
   (a category selector on phones), visit guidance, and the join band. Content is the same source the
   drawer used (usa-panel-content.json, USA_MEMBERSHIP_GUIDE). ?biomarker=<n> opens that test.
   ============================================================ */

export const POPPINS = "[font-family:var(--font-poppins),sans-serif]";
const PLAN = USA_MEMBERSHIP_PLANS.premium!;
export const CATEGORIES = USA_PANEL.categories.map((c) => ({ ...c, slug: panelSlug(c.name) }));
const TOTAL = USA_PANEL.totalBiomarkers;

function useJoin() {
  const router = useRouter();
  const { user } = useAccount();
  return () => {
    beginNavigation();
    if (user?.member) {
      router.push("/account");
      return;
    }
    stageMembershipPurchase("premium");
    router.push(membershipCheckoutHref("premium"));
  };
}

function JoinButton({ withPrice = true, className = "" }: { withPrice?: boolean; className?: string }) {
  const join = useJoin();
  return (
    <button type="button" onClick={join} className={`btn-primary ${className}`}>
      Join membership{withPrice && ` · ${PLAN.priceLabel}`}
      <ArrowRight className="h-4 w-4" />
    </button>
  );
}

/* ---------- Hero ----------
   Full viewport like the other product pages (user, 9 Nov 2026: "full viewport style hero like how in other
   pages"): the DNA Decoder / MedMatch build, a photo edge to edge with a light wash on the left for the copy
   (no facts strip at the foot, user, same day). Photo (11 Nov): Recraft V4.1 in the plan-card style with less teal
   (user), a home blood draw on a linen sofa; original in 05_Assets/What we test hero - USA - 2026-11-11. */
function Hero() {
  /* 13 Nov 2026 (user): a dark teal portrait, a woman resting her chin on her hand in a gym, looking up, so the
     hero is dark: white type over a deep wash on the left, the nav in its light-on-dark state (Chrome.tsx).
     Phones and portrait tablets (user: "the view port organising is not good", then "resize and place again"):
     one screen exactly, the photo's own tall 9:16 cut (Nano Banana Pro recompose) full bleed, her face high,
     the copy and buttons over the dark lower half. The source is
     1456px wide (Midjourney), so it is used at full size. Original in 05_Assets/What we test hero - USA -
     2026-11-13 - thinking; earlier heroes stay in /public/what-we-test. */
  return (
    <section id="wwt-hero" className="relative isolate -mt-[5rem] h-[max(720px,100svh)] overflow-hidden bg-[#04161a] text-white max-[900px]:h-[100svh] max-[900px]:min-h-[600px] max-[600px]:-mt-[4.75rem]">
      <div className="absolute inset-0 -z-10">
        <picture>
        <source media="(max-width: 900px)" srcSet="/what-we-test/hero-thinking-tall.jpg" />
        <img
          src="/what-we-test/hero-thinking.jpg"
          srcSet="/what-we-test/hero-thinking-mobile.jpg 1100w, /what-we-test/hero-thinking.jpg 1456w"
          sizes="100vw"
          alt="A woman in a gym resting her chin on her hand, looking up with a quiet smile"
          fetchPriority="high"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[30%_center] max-[1100px]:object-[0%_center] max-[900px]:object-[50%_20%]"
        />
        </picture>
        {/* washes: deep on the left for the copy, soft at the top for the nav and at the foot (desktop);
            on phones a fade from the photo into the dark ground under the copy */}
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(4,22,26,.82)_0%,rgba(4,22,26,.6)_30%,rgba(4,22,26,.18)_48%,transparent_60%)] max-[1100px]:bg-[linear-gradient(90deg,rgba(4,22,26,.85)_0%,rgba(4,22,26,.65)_40%,rgba(4,22,26,.2)_58%,transparent_70%)] max-[900px]:hidden" />
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(4,22,26,.5)_0%,transparent_18%,transparent_72%,rgba(4,22,26,.7)_100%)] max-[900px]:bg-[linear-gradient(180deg,rgba(4,22,26,.45)_0%,transparent_20%,transparent_42%,rgba(4,22,26,.7)_62%,rgba(4,22,26,.9)_100%)]" />
      </div>

      <Wrap className="flex h-full flex-col justify-center pb-10 pt-[110px] max-[900px]:justify-end max-[900px]:pb-[max(32px,env(safe-area-inset-bottom))]">
        <Reveal className="max-w-[640px] max-[900px]:max-w-[560px]">
          <h1 className="t-h1 text-[clamp(42px,4.4vw,68px)] leading-[1.05] text-white [text-shadow:0_2px_24px_rgba(0,0,0,.3)] max-[600px]:text-[clamp(32px,9vw,40px)]">Know what we test.</h1>
          <p className="mt-6 max-w-[540px] t-lead text-white/85 max-[600px]:mt-3 max-[600px]:text-[16px]">
            {TOTAL} biomarkers. {CATEGORIES.length} health areas. One clear view of your health.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3 max-[600px]:mt-5 max-[600px]:grid max-[600px]:grid-cols-2 max-[600px]:gap-2.5">
            <a href="#biomarkers" className="btn-primary whitespace-nowrap max-[600px]:!px-3 max-[600px]:!text-[14px]">Explore the tests <ArrowRight className="h-4 w-4 max-[400px]:hidden" /></a>
            <a href="/membership" className="btn-secondary-dark whitespace-nowrap max-[600px]:!px-3 max-[600px]:!text-[14px]">View membership</a>
          </div>
          <p className="mt-4 t-caption text-white/70 max-[600px]:mt-3">
            The full panel, twice a year · {PLAN.priceLabel}/year
          </p>
        </Reveal>
      </Wrap>

    </section>
  );
}

/* ---------- The panel: search, filters, index, categories ---------- */
/* each category's picture (the soft clay set from What we test) and one plain line on what the group tells
   you (our words, 9 Nov 2026). Pancreas, Prostate and the two urine groups got their own pictures the same day
   (Nano Banana Pro on Higgsfield, the set's liver, kidney and vitamins pictures as style references). */
export const CATEGORY_LOOK: Record<string, { image: string; intro: string }> = {
  "Heart & cholesterol": { image: "heart-and-cholesterol", intro: "Cholesterol, blood fats and proteins linked to heart health." },
  "Blood sugar & metabolism": { image: "blood-sugar-and-diabetes", intro: "A closer look at blood sugar and insulin." },
  Liver: { image: "liver-health", intro: "How well your liver makes proteins, clears waste and copes with strain." },
  Kidney: { image: "kidney-health", intro: "How well your kidneys filter your blood and keep protein out of your urine." },
  "Electrolytes & minerals": { image: "iron-overload", intro: "The salts and minerals that keep your nerves, muscles and fluid balance steady." },
  Thyroid: { image: "thyroid", intro: "The gland that sets your pace: energy, weight, temperature and mood." },
  Hormones: { image: "hormones-and-adrenal", intro: "Stress and sex hormones that affect energy, sleep, fertility and mood." },
  "Iron & vitamins": { image: "nutrition-and-b-vitamins", intro: "Your iron stores and the vitamins behind energy, nerves and bones." },
  "Inflammation & blood count ratios": { image: "blood-clotting", intro: "Signs of hidden inflammation, read from your blood and its cell counts." },
  "Autoimmunity & joints": { image: "gut-and-immune-ibd", intro: "Antibodies that can point to rheumatoid arthritis before joints are damaged." },
  "Bone & muscle": { image: "bone-and-vitamin-d", intro: "The hormone and minerals that keep bones strong, and a marker of muscle strain." },
  Pancreas: { image: "pancreas", intro: "Two enzymes that rise when the pancreas is irritated or inflamed." },
  Prostate: { image: "prostate", intro: "PSA readings that help track prostate health over time." },
  "Tumor markers": { image: "hereditary-cancer-risk", intro: "Proteins some tumors release. A guide for follow-up, never a diagnosis on its own." },
  "Complete blood count (CBC)": { image: "anemia-and-blood", intro: "Your red cells, white cells and platelets: oxygen, infection and clotting." },
  Urinalysis: { image: "urinalysis", intro: "A quick read of your urine for sugar, protein, blood and signs of infection." },
  "Urine microscopy": { image: "urine-microscopy", intro: "What a close look at your urine sample shows: cells, crystals and bacteria." },
};

/* the tile and area photos (user, 11 Nov 2026: "aesthetic picture for those cards like how plan cards in home"):
   Recraft V4.1 on Higgsfield with the plan cards' prompt style (soft morning light, deep teal, sage, off-white);
   originals in ~/01_Projects/Active/MrYoda/Website/05_Assets/What we test photos - USA - 2026-11-11 */
const CATEGORY_PHOTO: Record<string, string> = {
  "Heart & cholesterol": "heart-and-cholesterol",
  "Blood sugar & metabolism": "blood-sugar-and-metabolism",
  "Liver": "liver",
  "Kidney": "kidney",
  "Electrolytes & minerals": "electrolytes-and-minerals",
  "Thyroid": "thyroid",
  "Hormones": "hormones",
  "Iron & vitamins": "iron-and-vitamins",
  "Inflammation & blood count ratios": "inflammation",
  "Autoimmunity & joints": "autoimmunity-and-joints",
  "Bone & muscle": "bone-and-muscle",
  "Pancreas": "pancreas",
  "Prostate": "prostate",
  "Tumor markers": "tumor-markers",
  "Complete blood count (CBC)": "complete-blood-count",
  "Urinalysis": "urinalysis",
  "Urine microscopy": "urine-microscopy",
};
export const photoOf = (name: string) => `/what-we-test/photos/${CATEGORY_PHOTO[name]}.webp`;
/* wide banner cuts for the area pages (Recraft V4.1 16:9, 11 Nov 2026), same names as the card photos */
export const bannerOf = (name: string) => `/what-we-test/banners/${CATEGORY_PHOTO[name]}.webp`;

export type Hit = UsaPanelCategory["tests"][number];
type Filter = "all" | "measured" | "calculated" | "profile";
const FILTERS: readonly [Filter, string][] = [["all", "All"], ["measured", "Measured"], ["calculated", "Calculated"], ["profile", "Profile results"]];
const matches = (t: Hit, cat: string, q: string, f: Filter) => {
  if (f === "calculated" && t.measurementType !== "Calculated") return false;
  if (f === "measured" && t.measurementType !== "Measured") return false;
  if (f === "profile" && t.measurementType) return false;
  if (!q) return true;
  const conditions = "possibleConditions" in t ? ((t.possibleConditions as string[] | undefined) ?? []) : [];
  return [t.name, cat, ...conditions].some((s) => s.toLowerCase().includes(q));
};

/* Search, then the result types as pills (user, 11 Nov 2026: no native dropdowns on this page) */
function SearchBox({ query, setQuery }: { query: string; setQuery: (v: string) => void }) {
  return (
    <label className={styles.search}>
      <Search className="h-4 w-4 shrink-0 text-ink-2" />
      <span className="sr-only">Search biomarkers</span>
      <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search a test or condition" />
      {query && <button type="button" onClick={() => setQuery("")} aria-label="Clear search"><Close className="h-4 w-4" /></button>}
    </label>
  );
}

function FilterPills({ filter, setFilter, counts }: { filter: Filter; setFilter: (f: Filter) => void; counts: Record<Filter, number> }) {
  return (
    <div className={styles.pills} role="group" aria-label="Result type">
      {FILTERS.map(([value, label]) => (
        <button key={value} type="button" aria-pressed={filter === value} onClick={() => setFilter(value)}>
          {label}<span>{counts[value]}</span>
        </button>
      ))}
    </div>
  );
}


export const typeOf = (t: Hit) => t.measurementType || "Profile result";
export const summaryOf = (t: Hit) => { const first = t.whatItMeasures.split(/(?<=\.)\s/)[0]; return first.length > 160 ? `${first.slice(0, 157).trimEnd()}…` : first; };

/* option B of three (user, 11 Nov 2026): each test is a small card with its type, name and one line; the card
   opens the full explanation in a sheet */
function TestCard({ test, onOpen }: { test: Hit; onOpen: (t: Hit) => void }) {
  return (
    <li>
      <button type="button" className={styles.testCard} onClick={() => onOpen(test)} data-biomarker={test.sourceNumber}>
        <span className={styles.testTag}>{typeOf(test)}</span>
        <span className={styles.testName}>{test.name}</span>
        <span className={styles.testSummary}>{summaryOf(test)}</span>
        <span className={styles.testMore}>Read more <MaterialIcon name="arrow_forward" className="h-4 w-4" /></span>
      </button>
    </li>
  );
}

export function TestGrid({ tests, onOpen }: { tests: Hit[]; onOpen: (t: Hit) => void }) {
  return <ul className={styles.testGrid}>{tests.map((t) => <TestCard key={t.sourceNumber} test={t} onOpen={onOpen} />)}</ul>;
}

/* Charan (call, 10 Nov 2026): the long page of every area was "clumsy". The panel now opens on the 17 areas as
   big photo cards in a sideways-scrolling row, the name over the picture (user, 11 Nov); picking one shows only that area's tests, with "All health areas" to go back and the
   neighbouring areas at the foot (user picked option A of three, 11 Nov). Search or the result-type filter
   lists matches from every area. Each area has its own URL (?area=<slug>), so the browser back button works. */
function Panel() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [sheetTest, setSheetTest] = useState<Hit | null>(null);
  const closeSheet = useCallback(() => setSheetTest(null), []);
  const top = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const q = query.trim().toLowerCase();
  const narrowed = !!q || filter !== "all";
  const shown = useMemo(() => CATEGORIES.map((c) => ({ ...c, hits: c.tests.filter((t) => matches(t, c.name, q, filter)) })).filter((c) => c.hits.length), [q, filter]);
  const hitCount = shown.reduce((count, c) => count + c.hits.length, 0);
  const counts = useMemo(() => Object.fromEntries(FILTERS.map(([f]) => [f, CATEGORIES.reduce((n, c) => n + c.tests.filter((t) => matches(t, c.name, q, f)).length, 0)])) as Record<Filter, number>, [q]);

  // links from before the area pages (?area=, ?biomarker=, #slug) open the area's own page
  const router = useRouter();
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const number = params.get("biomarker");
    const slug = number
      ? CATEGORIES.find((c) => c.tests.some((t) => String(t.sourceNumber) === number))?.slug
      : [params.get("area"), window.location.hash.slice(1)].find((v) => v && CATEGORIES.some((c) => c.slug === v));
    if (slug) router.replace(`/what-we-test/${slug}/${number ? `?biomarker=${number}` : ""}`);
  }, [router]);

  const rail = useRef<HTMLUListElement>(null);
  const slide = (dir: number) => {
    const el = rail.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: reduced ? "instant" : "smooth" });
  };

  return (
    <section id="biomarkers" className={styles.panel}>
      <Wrap>
        <div ref={top} className={styles.panelHeader}>
          <div>
            <h2 className="t-h2">Explore by health area.</h2>
            <p className={styles.subtitle}>Pick an area to see its tests. Every biomarker is included at both yearly visits.</p>
          </div>
          <SearchBox query={query} setQuery={setQuery} />
        </div>
        <FilterPills filter={filter} setFilter={setFilter} counts={counts} />

        <div ref={list} className={styles.body}>
          {narrowed ? (
            <div className={styles.areaView}>
              <p className={styles.resultCount} role="status">{hitCount} {hitCount === 1 ? "result" : "results"}{q ? ` for “${query.trim()}”` : ""}</p>
              {!shown.length && <div className={styles.empty}><p>No matching biomarkers. Try another test or condition.</p><button type="button" onClick={() => { setQuery(""); setFilter("all"); }}>Clear filters</button></div>}
              {shown.map((c) => <section key={c.slug} className={styles.resultGroup} aria-labelledby={`${c.slug}-h`}>
                <h3 id={`${c.slug}-h`}>{c.name}<span>{c.hits.length}</span></h3>
                <TestGrid tests={c.hits} onOpen={setSheetTest} />
              </section>)}
            </div>
          ) : (
            <div className={styles.rail}>
              <div className={styles.railArrows}>
                <button type="button" aria-label="Previous health areas" onClick={() => slide(-1)}><MaterialIcon name="arrow_back" className="h-5 w-5" /></button>
                <button type="button" aria-label="More health areas" onClick={() => slide(1)}><MaterialIcon name="arrow_forward" className="h-5 w-5" /></button>
              </div>
              <ul ref={rail} className={styles.cards}>
                {CATEGORIES.map((c) => (
                  <li key={c.slug}>
                    <Link href={`/what-we-test/${c.slug}/`} className={styles.card}>
                      <img src={photoOf(c.name)} alt="" width="600" height="750" loading="lazy" decoding="async" />
                      <span className={styles.cardFrost} aria-hidden />
                      <span className={styles.cardArrow} aria-hidden><MaterialIcon name="arrow_outward" className="h-5 w-5" /></span>
                      <span className={styles.cardText}>
                        <span className={styles.cardName}>{c.name}</span>
                        <span className={styles.cardCount}>{c.sourceCount} {c.sourceCount === 1 ? "biomarker" : "biomarkers"}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </Wrap>
      <BottomSheet open={!!sheetTest} onClose={closeSheet} title={sheetTest?.name ?? "Test"} wide>
        {sheetTest && <BiomarkerDetail key={sheetTest.sourceNumber} test={sheetTest} className={styles.sheetDetail} />}
      </BottomSheet>
    </section>
  );
}

/* ---------- The plan card and the closing call ----------
   After the area cards, before the FAQs (user, 11 Nov 2026: "show how Function Health showed about plan card
   & final CTA"). Only the idea is borrowed: one plan in one card (photo, price, Join, what is included) and a
   short, quiet closing line with two buttons. Facts are ours (membership.ts, Charan's 6 Nov call); no claims
   we have not confirmed (no HSA/FSA, no clinician review). Light fills only, no strokes or shadows. */
const INCLUDED: readonly [Parameters<typeof MaterialIcon>[0]["name"], string][] = [
  ["labs", `${TOTAL} biomarkers across ${CATEGORIES.length} health areas`],
  ["event_repeat", "2 testing visits a year, the full panel at both"],
  ["home", "Blood draw at home in a 2-hour window, or at one of our 2 Dallas-area labs"],
  ["schedule", "Results 24-48 hours after your sample reaches our lab"],
  ["trending_up", "Both visits side by side in MyHealth, so you can see what changed"],
  ["family_restroom", "Add family members and book for them at any address we serve"],
];

export function PlanSection() {
  return (
    <section id="wwt-plan" className={styles.planSection} aria-labelledby="wwt-plan-h">
      <Wrap>
        <div className={styles.planHead}>
          <h2 id="wwt-plan-h" className="t-h2">All {TOTAL} biomarkers, in one membership.</h2>
          <p className={styles.subtitle}>No single tests, no add-ons to choose. One price for the year.</p>
        </div>
        <div className={styles.planCard}>
          <div className={styles.planPhoto}>
            <img src={PLAN.image ?? "/plans/premium.webp"} alt="" width="1200" height="800" loading="lazy" decoding="async" />
          </div>
          <div className={styles.planBody}>
            <p className={styles.planName}>{PLAN.label}</p>
            <p className={styles.planPrice}>
              <span>{PLAN.priceLabel}</span><small>/ {PLAN.cadence}</small>
              {PLAN.listPriceLabel && <s><span className="sr-only">Was </span>{PLAN.listPriceLabel}</s>}
            </p>
            <p className={styles.planTagline}>{PLAN.tagline} Paid once, covers 12 months.</p>
            <JoinButton withPrice={false} className="mt-6 w-full justify-center" />
            <ul className={styles.planList}>
              {INCLUDED.map(([icon, text]) => <li key={text}><MaterialIcon name={icon} className="h-5 w-5" />{text}</li>)}
            </ul>
          </div>
        </div>
      </Wrap>
    </section>
  );
}

function FinalCta() {
  return (
    <section id="wwt-final" className={styles.finalCta} aria-labelledby="wwt-final-h">
      <Wrap>
        <h2 id="wwt-final-h" className="t-h2">Two visits. One clear picture.</h2>
        <p>{TOTAL} biomarkers, twice a year, for {PLAN.priceLabel}.</p>
        <div className={styles.finalButtons}>
          <JoinButton />
          <a href="#biomarkers" className="btn-secondary">Browse the health areas</a>
        </div>
      </Wrap>
    </section>
  );
}

/* ---------- FAQ ----------
   The shared FAQ section the other pages use (user, 9 Nov 2026: "make those faqs like how in other pages"),
   in place of the Good to know accordion. Answers carry Praveen's guidance, shortened, and the collection
   answer from the USA FAQ sheet (src/lib/faq-data.ts). */
export const WWT_FAQS: readonly HomeFaqItem[] = [
  { q: "Are all 164 biomarkers tested at both visits?", a: "Yes. The full panel is included at both of your yearly visits. Your second visit falls three to six months after the first, so you can see what changed." },
  { q: "What makes up the 164 biomarkers?", a: "66 measured tests run directly on your sample, 63 calculated results worked out from measured values (for example, eGFR from creatinine), and 35 profile results, the individual readings from your blood count and urine profiles." },
  { q: "How should I prepare for a visit?", a: "Fast before your blood draw (water is fine) and book a morning slot if you can. Skip hard exercise the day before, tell us about medicines and supplements such as high-dose biotin, and note the first day of your last period if you have one. Your booking confirmation gives the exact fasting time." },
  { q: "Where is my sample collected?", a: "At home, a phlebotomist comes to the address of the person being tested within a 2-hour arrival window you choose, from 5 am to 2 pm. You can also visit one of our two Dallas-area labs." },
  { q: "When will I get my results?", a: "Results arrive in MyHealth 24-48 hours after your sample reaches our lab, grouped by health area, with both of your visits side by side." },
  { q: "Are the tumor markers and PSA a cancer screening?", a: "No. Tumor markers (AFP, CEA, CA 19-9, CA 15-3) and PSA are not screening tests on their own. Results describe your health at the time of testing and are not a diagnosis. Review any result outside the range with your clinician." },
];

/* ---------- Join pill ----------
   The closing CTA section is gone (user, 9 Nov 2026); a floating pill takes its place, the way the Yodaara
   pages do it: it rises once the hero has scrolled away and holds the price and the Join button. */
export function JoinFloat({ anchorId = "wwt-hero" }: { anchorId?: string }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const hero = document.getElementById(anchorId);
    if (!hero) return;
    let frame = 0;
    /* hidden again while the plan card or the closing call is on screen: they carry their own Join button */
    const inView = (id: string) => { const r = document.getElementById(id)?.getBoundingClientRect(); return !!r && r.top < window.innerHeight && r.bottom > 0; };
    const update = () => { frame = 0; setVisible(hero.getBoundingClientRect().bottom <= 0 && !inView("wwt-plan") && !inView("wwt-final")); };
    const schedule = () => { if (!frame) frame = window.requestAnimationFrame(update); };
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    schedule();
    return () => { window.removeEventListener("scroll", schedule); window.removeEventListener("resize", schedule); window.cancelAnimationFrame(frame); };
  }, [anchorId]);
  return (
    <div className={styles.joinFloat} data-visible={visible} aria-hidden={!visible} inert={!visible}>
      <p className={styles.joinPrice}>
        <span>{PLAN.priceLabel}<small> / {PLAN.cadence}</small></span>
        {PLAN.listPriceLabel && <s><span className="sr-only">Was </span>{PLAN.listPriceLabel}</s>}
      </p>
      <JoinButton withPrice={false} className="shrink-0" />
    </div>
  );
}

/* the panel's two styles (user, 9 Nov): the sticky category index beside dropdowns by default (the user
   found the three-pane explorer confusing: "previous one is better"); the explorer stays at ?style=explorer */
export function WhatWeTestPage() {
  const [style] = useState(() => (typeof window !== "undefined" && new URLSearchParams(window.location.search).get("style") === "explorer" ? "explorer" : "index"));
  return (
    <div className={POPPINS} data-wwt-page>
      <Hero />
      {style === "explorer" ? <WhatWeTestExplorer /> : <Panel />}
      <PlanSection />
      <FinalCta />
      <HomeFaq items={WWT_FAQS} moreHref="/faqs" compact />
      <JoinFloat />
    </div>
  );
}
