"use client";

/* The Yoda Longevity visit inside the Mr Yoda cart (drawer and /cart): one line with its total and a way into it.
   The visit has its own checkout (times, who is coming, health questions), so it is not mixed with test lines. */

import { inr } from "@/lib/longevity/data";
import { total, useVisitVersion, visit } from "@/lib/longevity/store";
import { usePeople } from "./usePeople";
import { openVisit } from "./ui";

export function VisitCartBlock({ onOpen, className = "" }: { onOpen?: () => void; className?: string }) {
  const v = useVisitVersion();
  const { me } = usePeople();
  const n = v >= 0 ? visit.items.length : 0;
  if (!n) return null;
  return (
    <div className={`flex items-center justify-between gap-4 rounded-[20px] bg-[#ecf7ee] px-5 py-4 ${className}`}>
      <div className="min-w-0">
        <p className="t-label">Yoda Longevity visit</p>
        <p className="t-caption">{n} {n === 1 ? "item" : "items"} · {inr(total(me))} · booked at its own checkout</p>
      </div>
      <button type="button" onClick={() => { onOpen?.(); openVisit(); }} className="btn-primary btn-deep min-h-10 shrink-0 px-4 font-14">View visit</button>
    </div>
  );
}
