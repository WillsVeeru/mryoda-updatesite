"use client";

import { type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import Reveal from "./Reveal";
import { useCart } from "./CartProvider";
import { useRegion } from "@/context/region.context";
import { getDnaPrice, savePct, type DnaProduct } from "@/lib/dna-data";
import { Wrap, Section, Label } from "./Shared";
import { Chevron, ArrowRight, Check } from "./ui";
import { PlanDrawer, KIND_LABEL } from "./PlanDrawer";
import { membershipSheetFor, plansFor, membershipCheckoutHref, stageMembershipPurchase, type MembershipPlanId, type MembershipPlanDef } from "@/lib/membership";
import { beginNavigation } from "@/lib/route-loader-boot";

/* ============================================================
   DNA Decoder · Choose your panel, as a showcase: a centred heading, then
   a pager on the left (prev / label / next) with the active panel's name,
   copy, price and Book now below it; on the right a column of thumbnails
   and one large image slot. Switching a panel crossfades the image and
   fades the text. Auto-advances gently; hover pauses; thumbnails and
   arrows switch directly. Image areas are placeholders for now.
   2026-09-24 (user: "instead of separate card for dna decoder membership panel bring into the design
   already exist"): the panel-plus-membership plan is the pager's first slide, with Choose plan and
   View details (the plan drawer) in place of Book now.
   ============================================================ */

type Slide = { key: string; kind: "kit"; product: DnaProduct } | { key: string; kind: "plan"; plan: MembershipPlanDef };

const HOLD_MS = 5200;
const SHADES = ["#d6d6d6", "#dedede", "#d2d2d2", "#dadada", "#d0d0d0", "#e0e0e0"];
/* photos per panel; panels without one keep a plain slot */
const PANEL_IMAGES: Record<string, { src: string; pos?: string }> = {
  "dna-decoder-complete": { src: "/panels/dna-decoder-complete.jpg", pos: "object-[50%_30%]" },
  dermacare: { src: "/panels/dermacare.jpg", pos: "object-[50%_30%]" },
  tricocare: { src: "/panels/tricocare.jpg", pos: "object-[45%_50%]" },
  nutrigenomics: { src: "/panels/nutrigenomics.jpg", pos: "object-center" },
};

export function DnaPanelsShowcase({
  products,
  title,
  intro,
  moreHref,
  moreLabel = "View all panels",
  lead,
  membershipPlanIds,
}: {
  products: readonly DnaProduct[];
  title: string;
  intro: string;
  moreHref?: string; // optional link to the full catalog page, shown under the intro
  moreLabel?: string;
  lead?: ReactNode; // an optional block between the section head and the kits
  membershipPlanIds?: readonly MembershipPlanId[]; // panel-plus-membership plans, shown as the first slides (only those the region sells)
}) {
  const { add } = useCart();
  const { country } = useRegion();
  const router = useRouter();
  /* the region's own plans only: a plan the region does not sell (Sports Genetics in India) is left out */
  const regionPlans = plansFor(country);
  const membershipPlans = (membershipPlanIds ?? []).map((id) => regionPlans[id]).filter((plan): plan is MembershipPlanDef => Boolean(plan));
  const sheet = membershipSheetFor(country);
  const slides: Slide[] = [
    ...membershipPlans.map((plan) => ({ key: `plan:${plan.id}`, kind: "plan" as const, plan })),
    ...products.map((product) => ({ key: product.slug, kind: "kit" as const, product })),
  ];
  const [active, setActive] = useState(0);
  const [shown, setShown] = useState(0); // what the text block currently displays; trails `active` by the fade-out
  const [restartKey, setRestartKey] = useState(0);
  const [detailPlan, setDetailPlan] = useState<MembershipPlanDef | null>(null);
  const closeDetail = useCallback(() => setDetailPlan(null), []);
  const pausedRef = useRef(false);
  const textRef = useRef<HTMLDivElement | null>(null);
  const n = slides.length;
  const s = slides[Math.min(shown, n - 1)];
  const kit = s.kind === "kit" ? s.product : null;
  const kitPrice = kit ? getDnaPrice(kit, country) : null;
  const choosePlan = (plan: MembershipPlanDef) => {
    beginNavigation();
    stageMembershipPurchase(plan.id);
    router.push(membershipCheckoutHref(plan.id));
  };
  /* a slide's picture: the plan wears its landing-page photo, kits their panel photo */
  const imageOf = (slide: Slide) => (slide.kind === "plan" ? { src: slide.plan.image, pos: "object-center" } : PANEL_IMAGES[slide.product.slug]);

  const go = (i: number) => {
    setActive(((i % n) + n) % n);
    setRestartKey((k) => k + 1);
  };

  /* steady auto-advance, paused while hovered */
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      if (!pausedRef.current) setActive((a) => (a + 1) % n);
    }, HOLD_MS);
    return () => clearInterval(id);
  }, [n, restartKey]);

  /* text change as a soft crossfade: the current words drift up and out, the next ones rise in */
  useEffect(() => {
    if (shown === active) return;
    const el = textRef.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(active);
      return;
    }
    gsap.killTweensOf(el);
    const out = gsap.to(el, { opacity: 0, y: -10, duration: 0.42, ease: "power2.inOut", onComplete: () => setShown(active) });
    return () => {
      out.kill();
    };
  }, [active, shown]);
  useEffect(() => {
    const el = textRef.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.killTweensOf(el);
    const tw = gsap.fromTo(el, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.8, ease: "power3.out", clearProps: "all" });
    return () => {
      tw.kill();
    };
  }, [shown]);

  return (
    <Section id="plans" className="bg-[#f1f1f1] !py-[clamp(72px,7vw,104px)]">
      <Wrap>
        <div className="mx-auto max-w-[760px] text-center">
          <Reveal variant="fade">
            <Label>Choose your panel</Label>
          </Reveal>
          <Reveal as="h2" variant="words" className="mt-[18px] t-h2">
            {title}
          </Reveal>
          <Reveal delay={120}>
            <p className="mx-auto mt-6 max-w-[620px] t-lead">{intro}</p>
          </Reveal>
          {moreHref && (
            <Reveal delay={200}>
              <a
                href={moreHref}
                className="btn-secondary mt-7 h-11 px-5"
              >
                {moreLabel} <ArrowRight className="h-4 w-4" />
              </a>
            </Reveal>
          )}
        </div>

        {lead}

        <div
          className="mt-14 grid grid-cols-[minmax(0,5fr)_minmax(0,7fr)] items-stretch gap-x-16 gap-y-10 max-[1000px]:grid-cols-1 max-[600px]:mt-10"
          onMouseEnter={() => {
            pausedRef.current = true;
          }}
          onMouseLeave={() => {
            pausedRef.current = false;
          }}
        >
          {/* left: pager on top, the active panel's words and price at the bottom */}
          <div className="flex flex-col justify-between gap-10">
            <div className="flex h-[58px] w-full max-w-[420px] items-center justify-between rounded-2xl bg-[#e6e6e6] p-2">
              <button type="button" onClick={() => go(active - 1)} aria-label="Previous panel" className="grid h-[42px] w-[42px] place-items-center rounded-xl bg-[#dadada] text-ink transition-colors hover:bg-[#cfcfcf]">
                <Chevron className="h-4 w-4 rotate-90" />
              </button>
              <span key={shown} className="t-label [animation:fadeIn_.7s_ease]">
                {s.kind === "plan" ? KIND_LABEL[s.plan.kind] : s.product.kicker}
              </span>
              <button type="button" onClick={() => go(active + 1)} aria-label="Next panel" className="grid h-[42px] w-[42px] place-items-center rounded-xl bg-[#dadada] text-ink transition-colors hover:bg-[#cfcfcf]">
                <Chevron className="h-4 w-4 -rotate-90" />
              </button>
            </div>

            <div ref={textRef} className="max-w-[500px]">
              {s.kind === "plan" ? (
                <>
                  <h3 className="t-h3">{s.plan.name} + a year of membership</h3>
                  <p className="mt-4 t-body">{s.plan.supportingCopy}</p>
                  <div className="mt-6 flex flex-wrap items-baseline gap-x-3 gap-y-2">
                    <span className="t-price text-[32px]">{s.plan.priceLabel}</span>
                    <span className="t-secondary">/ {s.plan.cadence}</span>
                    <span className="rounded-full bg-brand/12 px-2.5 py-1 t-chip text-accentink">Membership included</span>
                    {s.plan.reportTime && <span className="rounded-full bg-brand/12 px-2.5 py-1 t-chip text-accentink">{s.plan.reportTime}</span>}
                  </div>
                  <p className="mt-1.5 t-caption">{s.plan.billingLabel} · {s.plan.duration}</p>
                  <ul className="mt-5 grid gap-2">
                    {s.plan.points.slice(0, 3).map((pt) => (
                      <li key={pt} className="flex items-start gap-2.5 t-secondary">
                        <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand/12 text-accentink">
                          <Check className="h-3 w-3" />
                        </span>
                        {pt}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-7 flex flex-wrap items-center gap-3">
                    <button type="button" onClick={() => choosePlan(s.plan)} aria-label={`Choose plan, ${s.plan.name}`} className="btn-primary px-8 py-4 text-[16px] active:translate-y-px">
                      Choose plan <ArrowRight className="h-4 w-4" />
                    </button>
                    <button type="button" onClick={() => setDetailPlan(s.plan)} data-plan-details className="btn-secondary px-6 py-4 text-[16px]">
                      View details
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <h3 className="t-h3">{s.product.name}</h3>
                  <p className="mt-4 t-body">{s.product.tagline}</p>
                  <div className="mt-6 flex flex-wrap items-baseline gap-x-3 gap-y-2">
                    <span className="t-price text-[32px]">{kitPrice?.price}</span>
                    <span className="t-price-was text-[15px]">{kitPrice?.was}</span>
                    {kitPrice && <span className="rounded-full bg-brand/12 px-2.5 py-1 t-chip text-accentink">Save {savePct(kitPrice.price, kitPrice.was)}%</span>}
                    {s.product.featured && <span className="rounded-full bg-accentink px-2.5 py-1 t-chip text-white">Most chosen</span>}
                  </div>
                  <div className="mt-7 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => add(`dna:${s.product.slug}`)}
                      aria-label={`Book now, ${s.product.name}`}
                      className="btn-primary px-8 py-4 text-[16px] active:translate-y-px"
                    >
                      Book now <ArrowRight className="h-4 w-4" />
                    </button>
                    {/* user (2026-09-24): View details on the kits too. A plain link to the kit's page: the
                        site-wide TestDrawer catches it and opens the kit's details in the side panel */}
                    <a href={s.product.href} data-kit-details aria-label={`View details, ${s.product.name}`} className="btn-secondary px-6 py-4 text-[16px]">
                      View details
                    </a>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* right: thumbnail column and the large image slot */}
          <div className="flex gap-2.5 max-[600px]:flex-col-reverse">
            <div className="flex flex-col gap-2 max-[600px]:flex-row max-[600px]:overflow-x-auto">
              {slides.map((slide, i) => (
                <button
                  key={slide.key}
                  type="button"
                  onClick={() => go(i)}
                  aria-label={`Show ${slide.kind === "plan" ? `${slide.plan.name} plan` : slide.product.name}`}
                  aria-current={i === active ? "true" : undefined}
                  className={`h-[108px] w-[108px] shrink-0 overflow-hidden rounded-xl transition-[box-shadow,opacity] duration-300 max-[600px]:h-[72px] max-[600px]:w-[72px] ${i === active ? "opacity-100 ring-1 ring-[#bdbdbd] ring-offset-2 ring-offset-[#f1f1f1]" : "opacity-70 hover:opacity-100"}`}
                  style={{ backgroundColor: SHADES[i % SHADES.length] }}
                >
                  {imageOf(slide) && <img src={imageOf(slide)!.src} alt="" className={`h-full w-full object-cover ${imageOf(slide)!.pos ?? "object-center"}`} />}
                </button>
              ))}
            </div>
            <div className="relative aspect-[736/797] min-h-[420px] flex-1 overflow-hidden rounded-2xl max-[1000px]:aspect-[4/5] max-[600px]:min-h-0">
              {slides.map((slide, i) => (
                <div
                  key={slide.key}
                  aria-hidden={i !== active}
                  className={`absolute inset-0 transition-opacity duration-700 ease-[cubic-bezier(.4,0,.2,1)] ${i === active ? "opacity-100" : "opacity-0"}`}
                  style={{ backgroundColor: SHADES[i % SHADES.length] }}
                >
                  {imageOf(slide) && <img src={imageOf(slide)!.src} alt="" className={`absolute inset-0 h-full w-full object-cover ${imageOf(slide)!.pos ?? "object-center"}`} />}
                </div>
              ))}
            </div>
          </div>
        </div>
      </Wrap>
      {membershipPlans.length > 0 && (
        <PlanDrawer plan={detailPlan ?? membershipPlans[0]} sheet={sheet} open={detailPlan !== null} onClose={closeDetail} onJoin={() => choosePlan(detailPlan ?? membershipPlans[0])} joinLabel="Choose" />
      )}
    </Section>
  );
}
