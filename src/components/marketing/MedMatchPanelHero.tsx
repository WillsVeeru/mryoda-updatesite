"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { useRegion } from "@/context/region.context";
import { membershipCheckoutHref, membershipSheetFor, planFor, stageMembershipPurchase } from "@/lib/membership";
import { beginNavigation } from "@/lib/route-loader-boot";
import { MedMatchBookingFloat } from "./MedMatchBookingFloat";
import { KIND_LABEL, PlanDrawer } from "./PlanDrawer";
import Reveal from "./Reveal";
import { Wrap } from "./Shared";
import { ArrowRight, Check } from "./ui";
import styles from "./MedMatchPanelHero.module.css";

/** The MedMatch plan, right after the hero (India first; the USA too since 11 Nov 2026). */
export function MedMatchPanelHero() {
  const { country } = useRegion();
  const router = useRouter();
  /* the USA sells MedMatch Plus (both regions use this card since 11 Nov 2026) */
  const plan = planFor(country, country === "USA" ? "medmatch-plus" : "medmatch");
  const sheet = membershipSheetFor(country);
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), [setOpen]);
  const choose = () => {
    beginNavigation();
    stageMembershipPurchase(plan.id);
    router.push(membershipCheckoutHref(plan.id));
  };

  return (
    <>
      <section id="pricing" aria-labelledby="medmatch-plan-heading" className={styles.section}>
        <Wrap>
          <div className={styles.stage}>
            <Reveal variant="fade" className={styles.visual}>
              {/* Keep the established MedMatch photograph unobstructed. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={plan.image} alt="" loading="lazy" decoding="async" className={styles.photo} />
            </Reveal>

            <Reveal className={styles.offer}>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
                <span className="t-eyebrow">{KIND_LABEL[plan.kind]}</span>
                <span className="rounded-full bg-brand/12 px-3 py-1.5 t-chip text-accentink">Membership included</span>
              </div>
              <h2 id="medmatch-plan-heading" className={styles.offerTitle}>
                <span>{plan.name}</span>{" "}
                <span className={styles.offerSubtitle}>+ a year of membership</span>
              </h2>
              <p className="mt-5 max-w-[520px] t-body">{plan.supportingCopy}</p>

              <ul className={styles.benefits}>
                {plan.points.map((point) => (
                  <li key={point}>
                    <Check className="h-4 w-4 shrink-0 text-accentink" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>

              <div className={styles.purchase}>
                <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className={`t-price ${styles.price}`}>{plan.priceLabel}</span>
                  {plan.cadence && <span className="t-secondary">/ {plan.cadence}</span>}
                  {plan.reportTime && <span className="self-center rounded-full bg-brand/12 px-2.5 py-1 t-chip text-accentink">{plan.reportTime}</span>}
                </p>
                <p className="mt-2 t-caption">{plan.billingLabel} · {plan.duration}</p>
                <div className={styles.actions}>
                  <button type="button" onClick={choose} className="btn-primary h-13 px-7">
                    Choose plan · {plan.priceLabel}
                    <ArrowRight className="h-4 w-4 -rotate-45" />
                  </button>
                  <button type="button" onClick={() => setOpen(true)} className="btn-secondary h-13 px-6">
                    Plan details
                  </button>
                </div>
              </div>
            </Reveal>
          </div>

        </Wrap>
      </section>
      <PlanDrawer plan={plan} sheet={sheet} open={open} onClose={close} onJoin={choose} joinLabel="Choose" />
      <MedMatchBookingFloat plan={plan} onBuy={choose} />
    </>
  );
}
