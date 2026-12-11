"use client";

/* "Your visit": the Yoda Longevity cart as a right-hand panel, plus the booking toast. Mounted once in the root layout
   next to the Mr Yoda cart drawer; opened by the header cart on the Longevity pages, by "View your visit" in a toast,
   by an "Added" button, and from the Mr Yoda cart (its Yoda Longevity block). */

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { inr } from "@/lib/longevity/data";
import { issues, memberCard, saved, total, useVisitVersion, visit } from "@/lib/longevity/store";
import { usePeople } from "./usePeople";
import { Panel, Toast } from "./ui";
import { VisitList } from "./VisitList";

export function VisitHost() {
  const [open, setOpen] = useState(false);
  const path = usePathname() ?? "";
  useVisitVersion();
  const { me } = usePeople();
  useEffect(() => { const on = () => setOpen(true); window.addEventListener("yl:open-visit", on); return () => window.removeEventListener("yl:open-visit", on); }, []);
  /* close on a route change (render-time state update, not an effect) */
  const [at, setAt] = useState(path);
  if (at !== path) { setAt(path); setOpen(false); }
  const close = useCallback(() => setOpen(false), []);
  const items = visit.items, iss = issues(), sv = saved(me), card = (items.find((i) => i.type === "card") || memberCard(me.mobile))?.name;
  return (
    <>
      <Panel open={open} onClose={close} label="Your visit" foot={items.length ? (
        <div>
          {iss.length > 0 && <p className="mb-3 font-14 font-medium text-attention">Check the notes above to continue.</p>}
          {sv > 0 && <div className="mb-1.5 flex justify-between font-14 text-accentink"><span>Member price with your {card}</span><span className="tabular-nums">− {inr(sv)}</span></div>}
          <div className="flex items-baseline justify-between"><span className="t-label">Total</span><span className="t-price text-[24px]">{inr(total(me))}</span></div>
          <p className="mt-1 t-caption">GST may apply and is added at payment.</p>
          {iss.length ? <button type="button" disabled className="btn-primary btn-deep mt-4 min-h-12 w-full opacity-40">Check out</button>
            : <Link href="/longevity/checkout/" onClick={close} className="btn-primary btn-deep mt-4 min-h-12 w-full">Check out</Link>}
          {(me.mobile || "").length !== 10 && <p className="mt-3 text-center t-caption">You sign in with your mobile number and a one-time code.</p>}
        </div>
      ) : undefined}>
        {items.length ? <VisitList /> : (
          <div className="flex flex-col items-start gap-3 py-10">
            <p className="t-title-sm">Your visit is empty.</p>
            <p className="t-secondary">Book a Horizon assessment or a single session to start.</p>
            <div className="mt-3 flex flex-wrap gap-2.5">
              <Link href="/longevity/book/#horizon" onClick={close} className="btn-primary btn-deep min-h-11">Book your Horizon</Link>
              <Link href="/longevity/book/#sessions" onClick={close} className="btn-secondary min-h-11">Book a session</Link>
            </div>
          </div>
        )}
      </Panel>
      <Toast />
    </>
  );
}
