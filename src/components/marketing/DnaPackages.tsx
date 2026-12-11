"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import Reveal from "./Reveal";
import { useCart } from "./CartProvider";
import { useRegion } from "@/context/region.context";
import { getDnaPrice, savePct, type DnaProduct } from "@/lib/dna-data";
import { Wrap, Section } from "./Shared";
import { ArrowRight } from "./ui";
import { PlanDrawer } from "./PlanDrawer";
import { membershipSheetFor, plansFor, membershipCheckoutHref, stageMembershipPurchase, type MembershipPlanId, type MembershipPlanDef } from "@/lib/membership";
import { beginNavigation } from "@/lib/route-loader-boot";
import diseaseSymbols from "@/lib/generated/dna-disease-material-symbols.json";
import { geneticSample, sampleNoteFor } from "@/lib/region-features";

/* ============================================================
   DNA Decoder · Choose your panel, as packages (replaces the one-at-a-time showcase carousel).
   History, 2026-10-13:
   - Sudhakar: "make it simple like Yodaara packages, prices and purpose", "show them clearly all diff
     packages". User: light cards only, pictures in cards, in the home page membership plan photo style
     (public/plans: soft diffused light, pale cream and stone, dusty deep-teal accents). Comprehensive
     shows a three-generation family; TrichoCare a woman's own hair.
   - Sudhakar on WhatsApp, after the first preview: "this is good", "decrease the cards", 3 categories:
     the comprehensive panel; the 5 to 6 special panels (skin, hair, DNA Decoder Basic, sports, nutrition)
     in one section; the disease specific panels in another. User: disease panels get Google's Material Symbols icons, no photos; a click anywhere on a card opens its
     details in the side drawer (the TestDrawer for panels, the PlanDrawer for the plan).
   Layout: the plan(s) lead as one compact wide card; special panels are small photo cards, five across on
   desktop and one per row on phones (photo tile at the left); disease panels are compact icon cards, three
   across. User, same day: no eyebrow text on the cards or above the section heading. Then (reference: a super-app
   category grid): special panels became light single-hue gradient tiles (#F6FBF7 → #D9EEE0, with a hairline border to stand apart from the #f1f1f1 section) with a frosted-glass 3D illustration
   (second set, user: lighter and more elegant) blended into the right side. Type follows the site scale: group
   heads t-h3, product-card names t-title-lg (as MedMatch's panel cards), disease names t-title, copy t-secondary,
   meta t-caption, laid out as a bento (the first spans two columns), each with Book now and View details.
   Later the same day (user: "same like as in mr yoda app handoff figma exactly"): the Comprehensive plan and the
   special panels switched to the app's DNA / Panel card, photos and copy (see APP_CARD); disease panels stay.
   ============================================================ */

/* the Mr Yoda app's "DNA / Panel card" (Figma: Mr-yoda-app, DNA Decoder screen, component 5446:5125):
   full-bleed photo, frosted dark fade, kicker and save chips, white name, tagline, genes · turnaround,
   then a white "Book now · price" pill and an outlined Details pill. Copy and photos are the app's own
   (2026-10-13, user: "same like as in mr yoda app handoff figma exactly"); Basic and Sports Genetics are
   not in the app's four, so they take the same voice and the home page plan photos. */
const APP_CARD: Record<string, { photo: string; wide?: string; mid?: string; kicker: string; tagline: string; genes?: string; turnaround?: string; focus?: string }> = {
  "dna-decoder": { photo: "/panels/app/dna-decoder-panel.webp", wide: "/panels/app/dna-decoder-panel-wide.webp", mid: "/panels/app/dna-decoder-panel-md.webp", kicker: "The complete panel", tagline: "Disease risk, medication response, family planning, nutrition and ancestry. The full story, once.", genes: "300+ genes", turnaround: "~3 weeks", focus: "50% 22%" },
  "dna-decoder-complete": { photo: "/panels/app/dna-decoder-panel.webp", kicker: "The complete panel", tagline: "Disease risk, medication response, family planning, nutrition and ancestry. The full story, once.", genes: "300+ genes", turnaround: "~3 weeks", focus: "50% 22%" },
  "dna-decoder-basic": { photo: "/plans/dna-decoder.webp", kicker: "Essential panel", tagline: "A first look at what your genes say about your health.", focus: "50% 40%" },
  dermacare: { photo: "/panels/app/dermacare.webp", kicker: "Skin panel", tagline: "How your skin ages, heals and handles the sun.", genes: "35+ genes", turnaround: "~2 weeks", focus: "50% 30%" },
  tricocare: { photo: "/panels/app/tricocare.webp", kicker: "Hair panel", tagline: "Hair fall, early greying and growth, read from your genes.", genes: "25+ genes", turnaround: "~2 weeks", focus: "50% 30%" },
  "sports-genetics-in": { photo: "/imagesbazaar/dna-cardiovascular-sm1020557.jpg", kicker: "Sports panel", tagline: "Recovery, injury risk and endurance, read from your genes.", focus: "55% 30%" },
  "sports-genetics": { photo: "/imagesbazaar/dna-cardiovascular-sm1020557.jpg", kicker: "Sports panel", tagline: "Recovery, injury risk and endurance, read from your genes.", focus: "55% 30%" },
  nutrigenomics: { photo: "/panels/app/nutrigenomics.webp", kicker: "Nutrition panel", tagline: "How your body handles caffeine, carbs, salt and vitamins.", genes: "90+ genes", turnaround: "~2 weeks", focus: "50% 35%" },
};

/* Google Material Symbols (Rounded) for the disease panels, vendored as SVG paths like the Yodaara set */
const DISEASE_ICON: Record<string, keyof typeof diseaseSymbols> = {
  "dd-cancer-genetics": "oncology",
  "dd-nephrology": "nephrology",
  "dd-pulmonary": "pulmonology",
  "dd-diabetes-obesity": "glucose",
  "dd-rheumatology": "rheumatology",
  "dd-neurology": "neurology",
};

const CARD =
  "group relative flex h-full flex-col overflow-hidden rounded-[18px] border border-hair-strong bg-white transition-[border-color,transform,box-shadow] duration-200 ease-[cubic-bezier(.22,.7,.3,1)] hover:-translate-y-[2px] hover:border-[#d6d9d1] hover:shadow-[0_20px_40px_-28px_rgba(10,23,18,.45)] motion-reduce:transition-none motion-reduce:hover:translate-y-0";
const BOOK_FILLED =
  "relative z-[1] inline-flex h-10 items-center justify-center rounded-full bg-brand px-4 text-[14px] font-medium text-white transition-colors hover:bg-[#2a9d40]";
const BOOK =
  "relative z-[1] inline-flex h-10 items-center justify-center rounded-full border border-hair-strong bg-white px-4 text-[14px] font-medium text-ink transition-colors hover:border-brand/55 hover:bg-[#ecf7ee]";

/* the price line; a product with no price yet (Sports Genetics in India) reads "Price on request" */
function Price({ p, size = "md" }: { p: DnaProduct; size?: "md" | "sm" }) {
  const { country } = useRegion();
  const { price, was } = getDnaPrice(p, country);
  if (!price) return <span className="font-15 font-semibold text-ink-2">Price on request</span>;
  const save = savePct(price, was);
  return (
    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
      <span className={`${size === "sm" ? "font-20" : "font-22"} font-semibold tracking-[-.02em] text-ink tabular-nums`}>{price}</span>
      {was && <span className="font-13 text-muted line-through tabular-nums">{was}</span>}
      {save > 0 && <span className="rounded-full bg-brand/10 px-2 py-0.5 font-12 font-semibold text-accentink">Save {save}%</span>}
    </div>
  );
}

function BookButton({ p, filled = false }: { p: DnaProduct; filled?: boolean }) {
  const { add } = useCart();
  const { country } = useRegion();
  const cls = filled ? BOOK_FILLED : BOOK;
  if (!getDnaPrice(p, country).price)
    return (
      <a href="/contact/" className={cls}>
        Enquire
      </a>
    );
  return (
    <button type="button" onClick={() => add(`dna:${p.slug}`)} aria-label={`Book now, ${p.name}`} className={cls}>
      Book now
    </button>
  );
}

/* the name as a stretched link over the whole card: a click anywhere on the card (bar Book now) opens the
   site-wide TestDrawer, the side panel of details */
function PanelName({ p, className }: { p: DnaProduct; className: string }) {
  const hasPage = p.href.startsWith("/dna-tests/"); // every panel here: the TestDrawer opens it as a side panel
  return (
    <h4 className={`${className} transition-colors group-hover:text-accentink`}>
      {hasPage ? (
        <a href={p.href} data-kit-details className="after:absolute after:inset-0 after:content-['']">
          {p.name}
        </a>
      ) : (
        p.name
      )}
    </h4>
  );
}

/* ---------- 1 + 2 · the app's flagship panel card (the plan and the special panels) ---------- */
const CHIP =
  "absolute top-5 rounded-full border border-white/30 bg-[rgba(10,23,18,.55)] px-3 py-1.5 text-[14px] font-medium leading-5 text-white backdrop-blur-[7px]";
const PILL = "relative z-[1] flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full py-4 text-[16px] font-semibold leading-5 transition-colors";
const PILL_BOOK = "flex-auto px-5";
const PILL_DETAILS = "flex-auto px-5";

function AppPanelCard({
  slug,
  name,
  fallbackPhoto,
  kicker,
  tagline,
  genes,
  turnaround,
  price,
  chip,
  chipShort,
  hero = false,
  onBook,
  bookHref,
  bookLabel = "Book now",
  details,
}: {
  slug: string;
  name: string;
  fallbackPhoto?: string;
  kicker?: string;
  tagline?: string;
  genes?: string;
  turnaround?: string;
  price?: string;
  chipShort?: string; // the chip on phones, when the full one would meet the kicker
  chip?: string; // the top-right chip ("Save 18%", "Membership included"); none when empty
  hero?: boolean; // the Comprehensive plan: one full-width card
  onBook?: () => void;
  bookHref?: string;
  bookLabel?: string;
  details: { href: string } | { onClick: () => void };
}) {
  const app = APP_CARD[slug];
  const photo = app?.photo ?? fallbackPhoto;
  const meta = [app?.genes ?? genes, app?.turnaround ?? turnaround].filter(Boolean);
  const bookText = (
    <>
      {bookLabel}
      {price && <span className="tabular-nums">· {price}</span>}
    </>
  );
  const bookCls = `${PILL} ${PILL_BOOK} bg-white text-[#1c1e1c] hover:bg-[#eef3ef]`;
  return (
    <article
      onClick={(e) => {
        /* a click anywhere on the card (bar its own links and buttons) opens the details: the plan drawer, or the
           site-wide TestDrawer through the card's Details link (the copy sits in an absolute block, so a stretched
           link could not reach the photo) */
        if ((e.target as HTMLElement).closest("a,button")) return;
        if ("onClick" in details) details.onClick();
        else e.currentTarget.querySelector<HTMLAnchorElement>("a[data-kit-details]")?.click();
      }}
      className={/* the card's dark is the home page's deep green, as on the Premium plan card (user, 21 Oct: colour consistency, follow the home page) */ `group relative isolate cursor-pointer overflow-hidden rounded-[36px] bg-[#123527] ${hero ? "h-[540px] sm:h-[500px] lg:h-[480px]" : "h-[480px]"}`}
    >
      {photo && (
        /* the plan on desktop: a wide cut of the same photo (outpainted, him on the right third), so the
           card shows him at full resolution with the wall left clear for the copy */
        <picture>
          {hero && app?.wide && <source media="(min-width: 1440px)" srcSet={app.wide} />}
          {hero && app?.mid && <source media="(min-width: 1024px)" srcSet={app.mid} />}
          <img
            src={photo}
            alt=""
            decoding="async"
            style={{ objectPosition: app?.focus ?? "50% 40%" }}
            className={`absolute inset-0 -z-10 h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(.22,.7,.3,1)] group-hover:scale-[1.03] motion-reduce:transition-none ${hero ? "lg:![object-position:100%_0%]" : ""}`}
          />
        </picture>
      )}
      {hero && (
        <div aria-hidden className="absolute inset-0 -z-[5] hidden bg-[linear-gradient(90deg,rgba(18,53,39,.92)_0px,rgba(18,53,39,.86)_480px,rgba(18,53,39,.3)_620px,rgba(18,53,39,0)_720px)] lg:block" />
      )}
      {/* the app's Frost: a 300px fade to deep green-black, blurred behind the copy */}
      <div aria-hidden className={`absolute inset-x-0 bottom-0 -z-[5] ${hero ? "h-[400px] sm:h-[340px] lg:hidden" : "h-[300px]"} bg-[linear-gradient(180deg,rgba(18,53,39,0)_0%,rgba(18,53,39,.45)_45%,rgba(18,53,39,.78)_100%)] backdrop-blur-[9px] [mask-image:linear-gradient(180deg,transparent,#000_38%)]`} />
      {(app?.kicker ?? kicker) && <span className={`${CHIP} left-5`}>{app?.kicker ?? kicker}</span>}
      {chip && (
        <span className={`${CHIP} right-5`}>
          {chipShort ? (
            <>
              <span className="sm:hidden">{chipShort}</span>
              <span className="max-sm:hidden">{chip}</span>
            </>
          ) : (
            chip
          )}
        </span>
      )}
      <div className={`absolute inset-x-0 bottom-0 flex flex-col gap-2.5 p-6 ${hero ? "lg:max-w-[500px] lg:p-10 xl:max-w-[580px]" : ""}`}>
        <h4 className="text-balance text-[30px] font-semibold leading-[34px] tracking-[-0.3px] text-white">
          {name}
        </h4>
        {(app?.tagline ?? tagline) && <p className="text-[15px] leading-[22px] text-white/85">{app?.tagline ?? tagline}</p>}
        {meta.length > 0 && (
          <p className="flex items-center gap-2 whitespace-nowrap text-[14px] font-medium leading-5 text-white/80">
            {meta.map((m, i) => (
              <span key={m} className="flex items-center gap-2">
                {i > 0 && <span className="text-white/60">·</span>}
                {m}
              </span>
            ))}
          </p>
        )}
        <div className="flex w-full gap-2.5 pt-1.5 sm:max-w-[440px]">
          {bookHref ? (
            <a href={bookHref} onClick={(e) => e.stopPropagation()} className={bookCls}>
              {bookText}
            </a>
          ) : (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onBook?.();
              }}
              aria-label={`${bookLabel}, ${name}`}
              className={bookCls}
            >
              {bookText}
            </button>
          )}
          {"href" in details ? (
            <a href={details.href} data-kit-details aria-label={`Details, ${name}`} className={`${PILL} ${PILL_DETAILS} border-[1.5px] border-white/80 text-white hover:bg-white/10`}>
              Details
            </a>
          ) : (
            <button
              type="button"
              data-plan-details
              onClick={(e) => {
                e.stopPropagation();
                details.onClick();
              }}
              className={`${PILL} ${PILL_DETAILS} border-[1.5px] border-white/80 text-white hover:bg-white/10`}
            >
              Details
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

/* the Comprehensive plan in the app card: Book now chooses the plan, the card and Details open the plan drawer */
function PlanCard({ plan, title, hero, onChoose, onDetails }: { plan: MembershipPlanDef; title?: string; hero?: boolean; onChoose: () => void; onDetails: () => void }) {
  return (
    <AppPanelCard
      slug={plan.id}
      name={title ?? plan.name}
      fallbackPhoto={plan.image}
      price={plan.priceLabel}
      chip="Membership included"
      chipShort="+ Membership"
      hero={hero}
      onBook={onChoose}
      details={{ onClick: onDetails }}
    />
  );
}

/* a special panel in the app card: Book now adds the kit to the cart; the card and Details open the TestDrawer */
function SpecialCard({ p }: { p: DnaProduct }) {
  const { add } = useCart();
  const { country } = useRegion();
  const { price, was } = getDnaPrice(p, country);
  const save = price ? savePct(price, was) : 0;
  return (
    <AppPanelCard
      slug={p.slug}
      name={p.name}
      kicker={p.kicker}
      tagline={p.tagline}
      genes={/\d/.test(p.genes) ? p.genes : undefined}
      turnaround={p.turnaround}
      price={price || undefined}
      chip={save > 0 ? `Save ${save}%` : undefined}
      onBook={price ? () => add(`dna:${p.slug}`) : undefined}
      bookHref={price ? undefined : "/contact/"}
      bookLabel={price ? "Book now" : "Enquire"}
      details={{ href: p.href }}
    />
  );
}

/* ---------- 3 · a disease panel: compact icon card ---------- */
function DiseaseCard({ p }: { p: DnaProduct }) {
  const { country } = useRegion();
  return (
    <article className={`${CARD} p-5`}>
      <div className="flex items-center gap-4">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#E8F3EA] text-accentink" aria-hidden>
          {DISEASE_ICON[p.slug] && (
            <svg viewBox="0 -960 960 960" fill="currentColor" className="h-7 w-7" focusable="false" dangerouslySetInnerHTML={{ __html: diseaseSymbols[DISEASE_ICON[p.slug]] }} />
          )}
        </span>
        <div className="min-w-0">
          <PanelName p={p} className="t-title text-balance" />
        </div>
      </div>
      <p className="mt-3 min-h-[2lh] t-secondary">{p.tagline}</p>
      <p className="mb-4 mt-1.5 t-caption">{p.turnaround} · {geneticSample(country, "dna").kit}</p>
      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-hair pt-4">
        <Price p={p} size="sm" />
        <BookButton p={p} />
      </div>
    </article>
  );
}

function GroupHead({ title, note }: { title: string; note?: string }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
      <h3 className="t-h3">{title}</h3>
      {note && <p className="t-secondary">{note}</p>}
    </div>
  );
}

export function DnaPackages({
  title,
  intro,
  moreHref,
  moreLabel = "View all panels",
  membershipPlanIds,
  planTitles,
  special,
  specialTitle = "Special panels",
  disease = [],
}: {
  title: string;
  intro: string;
  moreHref?: string;
  moreLabel?: string;
  membershipPlanIds?: readonly MembershipPlanId[]; // panel-plus-membership plans, led first (only those the region sells)
  planTitles?: Partial<Record<MembershipPlanId, string>>; // a plan card's heading, when the page names it differently
  special: readonly DnaProduct[];
  specialTitle?: string;
  disease?: readonly DnaProduct[];
}) {
  const { country } = useRegion();
  const router = useRouter();
  const regionPlans = plansFor(country);
  const plans = (membershipPlanIds ?? []).map((id) => regionPlans[id]).filter((plan): plan is MembershipPlanDef => Boolean(plan));
  const sheet = membershipSheetFor(country);
  const [detailPlan, setDetailPlan] = useState<MembershipPlanDef | null>(null);
  const closeDetail = useCallback(() => setDetailPlan(null), []);
  const choosePlan = (plan: MembershipPlanDef) => {
    beginNavigation();
    stageMembershipPurchase(plan.id);
    router.push(membershipCheckoutHref(plan.id));
  };

  return (
    <Section id="plans" className="bg-[#f1f1f1] !py-[clamp(64px,6vw,96px)]">
      <Wrap>
        <div className="mx-auto max-w-[760px] text-center">
          <Reveal as="h2" variant="words" className="t-h2 text-balance">
            {title}
          </Reveal>
          <Reveal delay={120}>
            <p className="mx-auto mt-5 max-w-[620px] t-lead text-pretty">{intro}</p>
          </Reveal>
        </div>

        {plans.length > 0 && (
          <div className="mt-12 max-[600px]:mt-9">
            <GroupHead title={plans.length > 1 ? "Panels with membership" : "Comprehensive panel"} />
            <ul className={`mt-4 grid gap-4 ${plans.length > 1 ? "lg:grid-cols-2" : ""}`}>
              {plans.map((plan, i) => (
                <Reveal as="li" key={plan.id} delay={i * 80}>
                  <PlanCard plan={plan} title={planTitles?.[plan.id]} hero={plans.length === 1} onChoose={() => choosePlan(plan)} onDetails={() => setDetailPlan(plan)} />
                </Reveal>
              ))}
            </ul>
          </div>
        )}

        {special.length > 0 && (
          <div className="mt-12 max-[600px]:mt-9">
            <GroupHead title={specialTitle} note="Focused reports for everyday health" />
            <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
              {special.map((p, i) => {
                /* bento: with 5 panels the first spans two columns (2 + 1, then 3); with 4, two rows of 2 + 1 / 1 + 2 */
                const wide = special.length % 3 !== 0 && (i === 0 || (special.length === 4 && i === 3));
                return (
                  <Reveal as="li" key={p.slug} delay={(i % 3) * 60} className={wide ? "sm:col-span-2" : ""}>
                    <SpecialCard p={p} />
                  </Reveal>
                );
              })}
            </ul>
          </div>
        )}

        {disease.length > 0 && (
          <div className="mt-12 max-[600px]:mt-9">
            <GroupHead title="Disease-specific panels" note="Inherited risk for one condition, in depth" />
            <ul className="mt-4 grid gap-3 sm:gap-4 md:grid-cols-2 lg:grid-cols-3">
              {disease.map((p, i) => (
                <Reveal as="li" key={p.slug} delay={(i % 3) * 60}>
                  <DiseaseCard p={p} />
                </Reveal>
              ))}
            </ul>
          </div>
        )}

        {moreHref && (
          <div className="mt-10 text-center">
            <a href={moreHref} className="btn-secondary h-11 px-5">
              {moreLabel} <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        )}
      </Wrap>
      {plans.length > 0 && (
        <PlanDrawer plan={detailPlan ?? plans[0]} sheet={sheet} open={detailPlan !== null} onClose={closeDetail} onJoin={() => choosePlan(detailPlan ?? plans[0])} joinLabel="Choose" />
      )}
    </Section>
  );
}
