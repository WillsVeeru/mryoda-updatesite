"use client";

import { useRouter } from "next/navigation";
import Reveal from "./Reveal";
import { Wrap, Section, Label } from "./Shared";
import { ArrowRight, Check } from "./ui";
import { useRegion } from "@/context/region.context";
import { useAccount } from "@/context/account.context";
import { beginNavigation } from "@/lib/route-loader-boot";
import { membershipSheetFor, membershipCheckoutHref, stageMembershipPurchase, type IncludedIcon, type MembershipPlanDef } from "@/lib/membership";
import includedIcons from "@/lib/generated/included-benefit-icons.json";

/* ---------- Memberships & panels (home, below the hero) ----------
   Replaces the featured-tests section and keeps its frame: a sticky editorial column on the left,
   a two-column staggered card grid on the right. Plans, bullets, the shared-benefits strip and the
   small print come from the client's plan sheets via membershipSheetFor(); the eyebrow and the
   intro paragraph below are Claude's copy, written for the client to review. */
const COPY = {
  USA: {
    eyebrow: "Plans",
    body: "One biomarker membership. Two visits a year, the full panel at both, with results in MyHealth. DNA Decoder, MedMatch and other specialist panels are separate choices.",
  },
  India: {
    eyebrow: "Mr Yoda Club",
    body: "Family benefits. Personal testing. Every plan includes MyHealth access and 10% off tests for all family members. Start with Initial, step up to Premium for two testing visits a year, or choose the panel you want with Initial Membership benefits built in.",
  },
} as const;

/* the shared-benefits glyphs, drawn in the same stroke as the trust badges */
const GLYPHS: Record<IncludedIcon, React.ReactNode> = {
  myhealth: (
    <>
      <rect x="3.5" y="5" width="17" height="11.5" rx="2" />
      <path d="M9 20h6M12 16.5V20" />
    </>
  ),
  discount: (
    <>
      <path d="m7 17 10-10" />
      <circle cx="8" cy="8" r="1.6" />
      <circle cx="16" cy="16" r="1.6" />
    </>
  ),
  family: (
    <>
      <circle cx="9" cy="8" r="3" />
      <circle cx="16.5" cy="9.5" r="2.4" />
      <path d="M3.5 19c.5-3.3 2.7-5 5.5-5s5 1.7 5.5 5" />
      <path d="M15 18.5c.3-2.2 1.6-3.5 3.5-3.5 1.1 0 2 .4 2.5 1" />
    </>
  ),
  counsellor: <path d="M4.5 6.5A2.5 2.5 0 0 1 7 4h10a2.5 2.5 0 0 1 2.5 2.5v7A2.5 2.5 0 0 1 17 16h-6l-4.5 3.5V16H7a2.5 2.5 0 0 1-2.5-2.5v-7Z" />,
  home: (
    <>
      <path d="m4 11 8-7 8 7" />
      <path d="M6 9.5V20h12V9.5" />
      <path d="M10 20v-5.5h4V20" />
    </>
  ),
  ticket: (
    <>
      <path d="M6.5 3.5h11v17l-2.2-1.5-2.1 1.5-2.2-1.5-2.1 1.5-2.4-1.5v-17Z" />
      <path d="M9.5 8h5M9.5 11.5h5M9.5 15h3" />
    </>
  ),
};
/* Since 2026-09-16 the benefit glyphs are Streamline Flex Line icons (user: "replace icons in
   membership and panel drawers info, take from streamline hq flex line"), synced per icon key by
   scripts/streamline-icons.mjs (the included-benefits set of scripts/streamline-icons.manifest.json)
   into src/lib/generated/included-benefit-icons.json. One glyph serves every place the shared
   benefits appear (plan drawers, plan cards, the sales page, checkout); the hand-drawn GLYPHS above
   are the fallback for a key the sync has not covered. */
type StreamlineIcon = { hash: string; name: string; family: string; viewBox: string; body: string; webUrl: string; source: string };
const STREAMLINE_GLYPHS: Record<string, StreamlineIcon | undefined> = includedIcons;

export const IncludedGlyph = ({ icon }: { icon: IncludedIcon }) => {
  const remote = STREAMLINE_GLYPHS[icon];
  if (remote) {
    /* Flex icons sit on a 14-unit grid: keep the 1.7/24 stroke at the same on-screen weight */
    const unit = Number(remote.viewBox.split(/\s+/)[2]) || 24;
    return (
      <svg
        viewBox={remote.viewBox}
        className="h-[18px] w-[18px]"
        fill="none"
        stroke="currentColor"
        strokeWidth={+((1.7 * unit) / 24).toFixed(2)}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
        dangerouslySetInnerHTML={{ __html: remote.body }}
      />
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {GLYPHS[icon]}
    </svg>
  );
};

/* one action, the brand-green pill the cards' Join buttons use: the whole section is the pitch,
   so the editorial column just hands over to the Become a member page (user: "remove two button
   just give become a member button green button in home", 2026-09-15) */
function Actions({ className = "" }: { className?: string }) {
  return (
    <div className={`flex flex-wrap items-center gap-4 ${className}`}>
      <a
        href="/membership"
        className="group inline-flex items-center gap-2.5 rounded-full bg-brand px-8 py-3.5 font-15 font-semibold text-white shadow-[0_10px_30px_-18px_rgba(10,23,18,.35)] transition-colors hover:bg-[#2a9d40]"
      >
        Become a member
        <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
      </a>
    </div>
  );
}

/* one plan, in the featured-card frame: the photo slot becomes the plan header (name + price), the
   Premium plan takes the sheet's deep-green card, the bullets sit where the copy sat, and Join
   replaces Book Now */
function PlanCard({ plan, onJoin }: { plan: MembershipPlanDef; onJoin: (plan: MembershipPlanDef) => void }) {
  const dark = plan.highlight;
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-[28px] border border-hair bg-white shadow-[0_18px_44px_-30px_rgba(10,23,18,.4)] transition-[transform,box-shadow,border-color] duration-200 ease-[cubic-bezier(.22,.7,.3,1)] hover:-translate-y-[3px] hover:border-[#d6d9d1] hover:shadow-[0_30px_60px_-30px_rgba(10,23,18,.5)]">
      <div className={`m-2.5 rounded-[20px] px-6 pb-6 pt-5 ${dark ? "bg-[#123527] text-white" : "bg-[#f2f6ef] text-ink"}`}>
        <span className={`inline-flex rounded-full px-2.5 py-1 font-12 font-semibold tracking-[-.01em] ${dark ? "bg-white/[.12] text-white/85" : "bg-white text-ink-2"}`}>
          {plan.kind === "panel" ? "Panel + membership" : "Membership"}
        </span>
        <h3 className={`mt-4 font-22 font-semibold tracking-[-.02em] ${dark ? "text-white" : "text-ink"}`}>{plan.name}</h3>
        <p className="mt-3 flex items-baseline gap-2">
          <span className="font-40 font-semibold leading-none tracking-[-.03em] tabular-nums">{plan.priceLabel}</span>
          <span className={`font-14 ${dark ? "text-white/70" : "text-muted"}`}>/ {plan.cadence}</span>
        </p>
      </div>
      <div className="flex flex-1 flex-col px-6 pb-6 pt-3">
        <ul className="grid gap-2.5">
          {plan.points.map((pt) => (
            <li key={pt} className="flex items-start gap-3 font-14 leading-[1.5] text-ink-2">
              <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand/15 text-accentink">
                <Check className="h-3 w-3" />
              </span>
              {pt}
            </li>
          ))}
        </ul>
        <div className="mt-auto border-t border-hair pt-4">
          <p className="mt-3 font-13 text-muted">
            {plan.billingLabel} · {plan.duration}
          </p>
          <button
            type="button"
            onClick={() => onJoin(plan)}
            aria-label={`Join ${plan.name}`}
            className="relative z-[1] mt-3.5 flex w-full items-center justify-center gap-2.5 rounded-full bg-brand py-3 font-15 font-semibold text-white transition-colors hover:bg-[#2a9d40] active:translate-y-px"
          >
            Join
            <ArrowRight className="h-4 w-4 -rotate-45" />
          </button>
        </div>
      </div>
    </article>
  );
}

export function MembershipOptions() {
  const { country } = useRegion();
  const { user } = useAccount();
  const router = useRouter();
  const sheet = membershipSheetFor(country);
  const copy = COPY[country === "USA" ? "USA" : "India"];

  /* members go to their account (membership card and benefits); everyone else stages the plan and heads to the membership checkout */
  const join = (plan: MembershipPlanDef) => {
    beginNavigation();
    if (user?.member) {
      router.push("/account");
      return;
    }
    stageMembershipPurchase(plan.id);
    router.push(membershipCheckoutHref(plan.id));
  };

  return (
    <Section id="memberships" className="!py-[clamp(88px,8.5vw,128px)]">
      <Wrap>
        <div className="grid grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-x-[clamp(48px,6vw,112px)] gap-y-14 max-[1000px]:grid-cols-1">
          {/* editorial column: stays put while the plans scroll past it */}
          <div className="relative">
            <div className="sticky top-[132px] max-[1000px]:static">
              <Reveal variant="fade">
                <Label>{copy.eyebrow}</Label>
              </Reveal>
              <Reveal as="h2" variant="words" className="mt-7 max-w-[520px] font-64 font-semibold leading-[.98] tracking-[-.045em] text-ink max-[600px]:font-40">
                {sheet.title}
              </Reveal>
              <Reveal delay={160}>
                <p className="mt-8 max-w-[440px] font-18 leading-[1.6] tracking-[-.01em] text-muted">{copy.body}</p>
              </Reveal>
              {/* the action sits above the benefits strip: the pinned column is taller than a short
                  viewport, and the button has to stay in view while the plans scroll past */}
              <Reveal delay={200} className="mt-9 max-[1000px]:hidden">
                <Actions />
              </Reveal>
              {/* the sheet's shared-benefits strip */}
              <Reveal delay={240}>
                <div className="mt-9 max-w-[440px] rounded-[22px] border border-hair bg-card-2/70 p-5">
                  <p className="font-12 font-semibold uppercase tracking-[.14em] text-accentink">{sheet.includedLabel}</p>
                  <ul className="mt-3 grid gap-2.5">
                    {sheet.included.map((b) => (
                      <li key={b.text} className="flex items-center gap-3 font-14 leading-[1.45] text-ink">
                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white text-accentink shadow-[0_6px_16px_-10px_rgba(10,23,18,.35)]">
                          <IncludedGlyph icon={b.icon} />
                        </span>
                        {b.text}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            </div>
          </div>

          {/* plans: two columns, the second stepped down for an editorial stagger */}
          <div>
            <div className="grid grid-cols-2 gap-6 max-[600px]:grid-cols-1">
              {sheet.plans.map((plan, i) => (
                /* the stagger is padding, not margin: with h-full a top margin pushes the second
                   column 80px past the grid, over the section's padding and the mobile button */
                <Reveal key={plan.id} delay={(i % 2) * 120} parallax={i % 2 === 1 ? 3 : 0} className={`h-full ${i % 2 === 1 ? "pt-20 max-[600px]:pt-0" : ""}`}>
                  <PlanCard plan={plan} onJoin={join} />
                </Reveal>
              ))}
            </div>
            {/* the sheet's small print stays on the Become a member page; the home section ends on the cards */}
          </div>
        </div>
        {/* on narrower screens the actions follow the plans */}
        <Reveal className="mt-12 hidden justify-center max-[1000px]:flex">
          <Actions className="justify-center" />
        </Reveal>
      </Wrap>
    </Section>
  );
}
