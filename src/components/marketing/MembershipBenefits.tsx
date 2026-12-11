"use client";

import type { Country } from "@/context/region.context";
import { benefitsFor, membershipSheetFor } from "@/lib/membership";
import { IncludedGlyph } from "./MembershipOptions";
import { TIER, type MemberTier } from "./MembershipTierCard";

/* ============================================================
   The Benefits card from the app's Figma (Membership / Benefits): the region's shared
   benefits as rows with a gem, an optional detail line and a glyph tile, in the tier's
   colours. Checkout shows it as "Included in both plans"; the account shows the
   member's own benefits, plus the plan's extras ("Premium adds") for Premium.
   ============================================================ */

const CheckGlyph = ({ className = "h-4 w-4" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
    <path d="M9.55 15.15 18.02 6.68a1 1 0 0 1 1.41 0 1 1 0 0 1 0 1.41l-9.17 9.2a1 1 0 0 1-1.42 0l-4.3-4.3a1 1 0 0 1 0-1.42 1 1 0 0 1 1.42 0l3.59 3.58Z" />
  </svg>
);

export function MembershipBenefitsCard({
  country,
  tier,
  title,
  extras = [],
  extrasTitle,
  id = "mc-benefits",
  columns = false,
  className = "",
}: {
  country: Country;
  tier: MemberTier;
  /* defaults to the plan sheet's label ("Included in both plans") */
  title?: string;
  /* plan-specific rows shown under the shared ones, e.g. Premium's visits */
  extras?: readonly string[];
  extrasTitle?: string;
  id?: string;
  /* two columns of rows once the card itself is 760px+ wide (the account's full-width placement) */
  columns?: boolean;
  className?: string;
}) {
  const t = TIER[tier];
  const sheet = membershipSheetFor(country);
  const details = benefitsFor(country);
  const detailFor = (text: string) => details.find((d) => text.toLowerCase().includes(d.title.toLowerCase().split(" ")[0]))?.detail;
  /* the "ticket" line is a condition (minimum order), not a benefit */
  const rows = sheet.included.filter((b) => b.icon !== "ticket");
  const line = tier === "initial" ? "border-[#2E5B3D]/20" : "border-[#8D7E6D]/25";
  return (
    <section aria-labelledby={id} data-benefits={tier} className={`relative overflow-hidden rounded-[32px] border px-5 pb-1 pt-5 max-[600px]:px-4 ${columns ? "@container" : ""} ${t.surface} ${className}`}>
      <span aria-hidden className={`pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full blur-[60px] ${t.glow}`} />
      <span aria-hidden className={`pointer-events-none absolute -bottom-12 -left-8 h-40 w-40 rounded-full blur-[60px] ${t.glow}`} />
      <h2 id={id} className="relative scroll-mt-28 font-20 font-semibold text-[#1C1E1C]">{title ?? sheet.includedLabel}</h2>
      <ul className={`relative mt-1 ${columns ? "@min-[760px]:grid @min-[760px]:grid-cols-2 @min-[760px]:gap-x-10" : `divide-y ${t.divider}`}`}>
        {rows.map((b, i) => (
          <li
            key={b.text}
            className={`flex items-center gap-5 py-4 ${
              columns ? (i === 0 ? "" : i === 1 ? `border-t @min-[760px]:border-t-0 ${line}` : `border-t ${line}`) : ""
            }`}
          >
            <div className="min-w-0 flex-1">
              {/* the gem sits in a 24px box one line tall, so it centres on the first line of a wrapped
                  title and the detail's 36px indent (24 + 12 gap) lines up with the title text */}
              <p className="flex items-start gap-3 font-18 font-medium text-[#2B2418] max-[600px]:font-16">
                <span className="flex h-[1lh] w-6 shrink-0 items-center justify-center">
                  <img src="/membership/gem.png" alt="" aria-hidden className={`h-3.5 w-auto ${t.coin}`} />
                </span>
                <span>{b.text}</span>
              </p>
              {detailFor(b.text) && <p className="mt-1.5 pl-9 font-15 text-[#6A5B45]">{detailFor(b.text)}</p>}
            </div>
            <span className={`grid h-[72px] w-[72px] shrink-0 place-items-center rounded-[22px] max-[600px]:h-14 max-[600px]:w-14 max-[600px]:rounded-[16px] ${t.tile} ${t.tileInk}`}>
              <span className="[&_svg]:h-7 [&_svg]:w-7"><IncludedGlyph icon={b.icon} /></span>
            </span>
          </li>
        ))}
      </ul>
      {extras.length > 0 && (
        <div className={`relative border-t py-4 ${tier === "initial" ? "border-[#2E5B3D]/20" : "border-[#8D7E6D]/25"}`}>
          {extrasTitle && <p className="font-16 font-semibold text-[#2B2418]">{extrasTitle}</p>}
          <ul className="mt-2.5 grid gap-2">
            {extras.map((x) => (
              <li key={x} className="flex items-start gap-2.5 font-15 text-[#2B2418]">
                <CheckGlyph className={`mt-0.5 h-4 w-4 shrink-0 ${t.tick}`} /> {x}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
