"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Close } from "./ui";
import { PlanDrawer, KIND_LABEL } from "./PlanDrawer";
import { useRegion } from "@/context/region.context";
import { membershipSheetFor, membershipCheckoutHref, stageMembershipPurchase, type MembershipPlanDef } from "@/lib/membership";
import { beginNavigation } from "@/lib/route-loader-boot";

/* ---------- Subscribe: Initial or Premium (brief 2026-09-23) ----------
   The My Health hero's Subscribe button used to leave for the membership page. It now opens this
   chooser: the region's two membership plans side by side (the panel plans are not memberships on their
   own), each with its sheet copy, bullets, Choose into the membership checkout and a Plan details link
   to the same drawer the landing page uses. Same chrome as the drawers: #f7f9f6, a close square, Escape
   and the dimmed backdrop close it, Lenis pauses while it is up. A bottom sheet on phones. */
export function SubscribeChooser({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { country } = useRegion();
  const router = useRouter();
  const sheet = membershipSheetFor(country);
  const plans = sheet.plans.filter((p) => p.kind === "membership");
  const closeBtn = useRef<HTMLButtonElement>(null);
  const [detail, setDetail] = useState<MembershipPlanDef | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const closeDetail = useCallback(() => setDetailOpen(false), []);

  /* the chooser portals to <body>: the hero it lives in is a framer-motion section whose transform
     would otherwise trap this fixed overlay (and its z-index) beneath the floating site header */
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const lenis = (window as unknown as { lenis?: { stop: () => void; start: () => void } }).lenis;
    lenis?.stop();
    closeBtn.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      lenis?.start();
    };
  }, [open, onClose]);

  const choose = (plan: MembershipPlanDef) => {
    beginNavigation();
    stageMembershipPurchase(plan.id);
    router.push(membershipCheckoutHref(plan.id));
  };

  if (!mounted) return null;
  return createPortal(
    <>
      <div data-subscribe-chooser className={`fixed inset-0 z-[95] ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
        <div onClick={onClose} className={`absolute inset-0 bg-[#0a1712]/45 backdrop-blur-[2px] transition-opacity duration-[420ms] ease-out ${open ? "opacity-100" : "opacity-0"}`} />
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Subscribe: choose Initial or Premium Membership"
          className={`absolute left-1/2 top-1/2 flex max-h-[min(92svh,860px)] w-[min(920px,94vw)] -translate-x-1/2 flex-col overflow-hidden rounded-[28px] bg-[#f7f9f6] shadow-[0_40px_120px_-40px_rgba(10,23,18,.6)] transition-[opacity,translate] duration-[420ms] ease-[cubic-bezier(.22,.7,.3,1)] max-[640px]:top-auto max-[640px]:bottom-0 max-[640px]:w-full max-[640px]:max-h-[92svh] max-[640px]:rounded-b-none max-[640px]:rounded-t-[28px] ${
            open ? "-translate-y-1/2 opacity-100 max-[640px]:translate-y-0" : "-translate-y-[46%] opacity-0 max-[640px]:translate-y-6"
          }`}
        >
          <div className="flex items-center justify-between gap-4 border-b border-hair-strong px-8 py-5 max-[640px]:px-5 max-[640px]:py-4">
            <div>
              <span className="t-title">Subscribe to My Health</span>
              <p className="mt-1 t-secondary">Every plan includes My Health access for a full year.</p>
            </div>
            <button
              ref={closeBtn}
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="grid h-12 w-12 shrink-0 place-items-center rounded-[14px] border border-hair-strong bg-white text-[#15692F] transition-colors hover:bg-[#ecf7ee]"
            >
              <Close className="h-5 w-5" />
            </button>
          </div>

          <div data-lenis-prevent className="grid grid-cols-2 gap-4 overflow-y-auto overscroll-contain p-6 max-[640px]:grid-cols-1 max-[640px]:p-4">
            {plans.map((plan) => {
              const dark = plan.highlight;
              return (
                <article
                  key={plan.id}
                  data-subscribe-plan={plan.id}
                  className={`flex flex-col rounded-[22px] border p-6 ${dark ? "border-transparent bg-[#123527] bg-[radial-gradient(120%_90%_at_0%_0%,rgba(255,255,255,.1),rgba(255,255,255,0)_62%)] text-white" : "border-hair-strong bg-white text-ink"}`}
                >
                  <span className={`inline-flex self-start rounded-full px-3 py-1.5 t-eyebrow ${dark ? "bg-white/[.12] text-white/85" : "bg-[#e9f0ea] text-accentink"}`}>{KIND_LABEL[plan.kind]}</span>
                  <h3 className={`mt-4 t-title-lg ${dark ? "text-white" : ""}`}>{plan.name}</h3>
                  <p className="mt-3 flex items-baseline gap-2">
                    <span className={`t-price font-36 ${dark ? "text-white" : ""}`}>{plan.priceLabel}</span>
                    <span className={`t-secondary ${dark ? "text-white/80" : ""}`}>/ {plan.cadence}</span>
                    {plan.reportTime && <span className={`ml-1 self-center rounded-full px-2.5 py-1 t-chip ${dark ? "bg-white/[.12] text-white/90" : "bg-brand/12 text-accentink"}`}>{plan.reportTime}</span>}
                  </p>
                  <p className={`mt-1 t-caption ${dark ? "text-white/60" : ""}`}>{plan.billingLabel} · {plan.duration}</p>
                  <p className={`mt-4 t-secondary ${dark ? "text-white/85" : ""}`}>{plan.supportingCopy}</p>
                  <ul className="mt-5 grid gap-2.5">
                    {plan.points.map((pt) => (
                      <li key={pt} className={`flex items-start gap-3 t-secondary ${dark ? "text-white/90" : ""}`}>
                        <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full ${dark ? "bg-white/15 text-white" : "bg-brand/15 text-accentink"}`}>
                          <Check className="h-3 w-3" />
                        </span>
                        {pt}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-auto pt-6">
                    <button
                      type="button"
                      onClick={() => choose(plan)}
                      className={`inline-flex h-13 w-full items-center justify-center gap-2.5 rounded-full px-6 font-15 font-semibold transition-colors active:translate-y-px ${dark ? "bg-white text-[#123527] hover:bg-[#ecf7ee]" : "bg-brand text-white hover:bg-[#2a9d40]"}`}
                    >
                      Choose · {plan.priceLabel}
                      <ArrowRight className="h-4 w-4 -rotate-45" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDetail(plan);
                        setDetailOpen(true);
                      }}
                      className={`mt-3 inline-flex items-center gap-2 t-label font-semibold underline underline-offset-[5px] ${dark ? "text-white/85 decoration-white/30 hover:text-white" : "text-[#15692F] decoration-[#15692F]/30 hover:text-[#0D382B]"}`}
                    >
                      Plan details <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
          <p className="border-t border-hair-strong px-8 py-4 t-caption max-[640px]:px-5">{sheet.footnotes.join(" ")}</p>
        </div>
        {/* the plan drawer lives inside the chooser's stacking context so it slides in above the chooser
            (the chooser itself sits above the floating header, which otherwise covered its title) */}
        <PlanDrawer plan={detail} sheet={sheet} open={detailOpen} onClose={closeDetail} onJoin={choose} joinLabel="Choose" />
      </div>
    </>,
    document.body,
  );
}
