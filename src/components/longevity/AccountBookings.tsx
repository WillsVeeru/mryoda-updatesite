"use client";

/* Account › Yoda Longevity: the guest's bookings (pre-launch account.html, review 44, concept A "Journey line", 3 Dec).
   Each booking is four stops on one line: Booked, Get ready, Your visit, Your results. The current stop is open with its actions:
   change a time up to 24 hours before, request a cancellation up to 48 hours before, add to calendar, directions.
   Bookings for the signed-in mobile number, kept on this device until the booking system is connected. */

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { Check, InfoCircle } from "@/components/marketing/ui";
import { CARDS, HZ_MIN, MAP_LINK, PHONE, PHONE_HREF, RULES, byId, clock, dayLabel, hzWin, inr, keyOf, label, mealTxt } from "@/lib/longevity/data";
import { bookings, digits, memberCard, useVisitVersion, type Booking, type VisitItem } from "@/lib/longevity/store";
import { usePeople } from "./usePeople";
import { HorizonPicker, LINKBTN, Note, SlotPicker, cx } from "./ui";

const noop = () => () => {};
const hoursTo = (o: { day: string; m: number }) => (new Date(o.day + "T00:00:00").getTime() + (480 + o.m) * 6e4 - Date.now()) / 36e5;
const timedOf = (b: Booking) => b.items.map((it, i) => ({ it, i })).filter((x) => x.it.day && x.it.m != null).sort((x, y) => (x.it.day! + String(1e4 + x.it.m!)).localeCompare(y.it.day! + String(1e4 + x.it.m!)));
const isPast = (b: Booking) => { const T = timedOf(b); return !!T.length && T[T.length - 1].it.day! < keyOf(new Date()); };
function whenOf(it: VisitItem) {
  if (it.type !== "horizon") return `${dayLabel(it.day!)}, ${label(it.m!)}`;
  const col = it.col != null ? `Home sample collection ${it.colDay && it.colDay !== it.day ? dayLabel(it.colDay) + ", " : ""}${clock(it.col)} - ${clock(it.col + 30)} AM${it.addr ? " at " + it.addr : ""}` : it.fast === "lounge" ? "Fasting sample at the lounge" : it.fast === "skip" ? "Fasting sample skipped" : "";
  return `${dayLabel(it.day!)}, ${hzWin(it.m!)}${it.place ? " · place " + it.place : ""}${it.meal ? " · " + mealTxt(it.m!) : ""}${col ? "\n" + col : ""}`;
}
function ics(b: Booking) {
  const pad = (n: number) => String(n).padStart(2, "0"), stamp = (day: string, m: number) => day.replace(/-/g, "") + "T" + pad(8 + Math.floor(m / 60)) + pad(m % 60) + "00";
  const ev = timedOf(b).map(({ it, i }) => ["BEGIN:VEVENT", `UID:${b.ref}-${i}@yodalongevity.com`, `DTSTAMP:${stamp(keyOf(new Date()), 0)}`, `DTSTART;TZID=Asia/Kolkata:${stamp(it.day!, it.m!)}`, `DTEND;TZID=Asia/Kolkata:${stamp(it.day!, it.m! + (it.type === "horizon" ? HZ_MIN : it.dur || 60))}`, `SUMMARY:${it.name} · Yoda Longevity`, "LOCATION:Yoda Longevity, Inorbit Mall Road, Madhapur, Hyderabad 500081", `DESCRIPTION:Booking ${b.ref}`, "END:VEVENT"].join("\r\n"));
  const blob = new Blob([["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Yoda Longevity//Booking//EN", ...ev, "END:VCALENDAR"].join("\r\n")], { type: "text/calendar" });
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `Yoda Longevity ${b.ref}.ics`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

export function AccountBookings() {
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  useVisitVersion();
  const { user, hydrated } = usePeople();
  const [open, setOpen] = useState<{ ref: string; kind: "chg" | "cancel"; i?: number } | null>(null);
  const [show, setShow] = useState<"upcoming" | "past">("upcoming");
  if (!mounted || !hydrated) return null;
  const mob = digits(user?.phone);
  const all = bookings.all(), mine = all.filter((b) => !mob || digits(b.mobile) === mob);
  const save = (b: Booking) => { bookings.save(all.map((x) => (x.ref === b.ref ? b : x))); };
  const list = mine.filter((b) => (show === "past" ? b.cancelReq || isPast(b) : !b.cancelReq && !isPast(b)));
  const card = memberCard(user?.phone);

  return (
    <div className="yl-acc">
      <div className="pg-head">
        <div>
          <h1 className="pg-title">Yoda Longevity</h1>
          <p className="pg-sub">Your visits, how to get ready, and your results.</p>
        </div>
      </div>

      {card && (
        <section className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-[24px] bg-[#ecf7ee] px-6 py-5">
          <div><p className="t-label">{card.name}</p><p className="t-caption">{(card.holderNames || []).length ? "For " + card.holderNames!.join(", ") + " · " : ""}valid until {card.untilLabel} · half price on wellness sessions</p></div>
          <Link href="/longevity/book/#sessions" className="btn-primary btn-deep min-h-11">Book a session</Link>
        </section>
      )}

      {mine.length === 0 ? (
        <div className="rounded-[24px] bg-white px-8 py-12 text-center ring-1 ring-hair-strong">
          <p className="t-title">No Yoda Longevity bookings yet</p>
          <p className="mx-auto mt-2 max-w-[440px] t-secondary">When you book a Horizon or a session, it shows here with how to get ready and, after your visit, your results.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3"><Link href="/longevity/book/#horizon" className="btn-primary btn-deep min-h-11">Book your Horizon</Link><Link href="/longevity/book/#sessions" className="btn-secondary min-h-11">Book a session</Link></div>
        </div>
      ) : (
        <>
          <div role="tablist" aria-label="Bookings" className="mb-5 flex gap-2">
            {(["upcoming", "past"] as const).map((k) => <button key={k} type="button" role="tab" aria-selected={show === k} onClick={() => setShow(k)} className={cx("min-h-10 rounded-full border px-4 font-14 font-medium", show === k ? "border-accentink bg-accentink text-white" : "border-hair-strong bg-white text-ink hover:bg-[#ecf7ee]")}>{k === "upcoming" ? "Upcoming" : "Past and cancelled"}</button>)}
          </div>
          {list.length === 0 && <p className="t-secondary">{show === "upcoming" ? "No upcoming visits." : "Nothing here yet."}</p>}
          <div className="grid gap-6">{list.map((b) => <Journey key={b.ref} b={b} open={open} setOpen={setOpen} save={save} />)}</div>
        </>
      )}
    </div>
  );
}

function Journey({ b, open, setOpen, save }: { b: Booking; open: { ref: string; kind: "chg" | "cancel"; i?: number } | null; setOpen: (o: { ref: string; kind: "chg" | "cancel"; i?: number } | null) => void; save: (b: Booking) => void }) {
  const T = timedOf(b), first = T[0]?.it, lastDay = T.length ? T[T.length - 1].it.day : null, today = keyOf(new Date());
  const HZ = b.items.filter((i) => i.type === "horizon"), hz = HZ[0];
  const stage = b.cancelReq ? 1 : first && first.day! < today ? 3 : first && first.day === today ? 2 : 1;
  /* several Horizons in one booking: "Horizon for Men and Children" (9 Dec QC: it was titled after the first one only) */
  const kinds = [...new Set(HZ.map((h) => h.name.replace(/^Horizon for /, "")))];
  const title = hz ? (kinds.length > 1 ? "Horizon for " + kinds.slice(0, -1).join(", ") + " and " + kinds[kinds.length - 1] : hz.name) : (b.items.find((i) => i.type !== "card") || b.items[0]).name;
  const prep = hz ? ["Bring a photo ID, a list of the medicines you take and any previous reports.", "Wear comfortable clothes and shoes for the fitness tests.", RULES.fasting] : ["Wear comfortable clothes.", "Your care team checks each session suits you before it starts."];
  const isOpen = (kind: "chg" | "cancel", i?: number) => open?.ref === b.ref && open.kind === kind && (i == null || open.i === i);

  const pick = (it: VisitItem, day: string, m: number, place?: number) => { Object.assign(it, { day, m }); if (place) it.place = place; if (it.type === "horizon" && it.colDay && it.colDay > day) delete it.colDay; save({ ...b, changed: true }); setOpen(null); };

  const stops: [string, React.ReactNode, React.ReactNode?][] = [
    ["Booked", `${b.ref} · paid ${inr(b.total)} · booked ${new Date(b.made).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}`],
    ["Get ready", b.cancelReq ? "Cancellation requested. We will call you to arrange it." : hz?.day ? (HZ.length > 1
        ? <span className="grid gap-2">{HZ.map((h, i) => <span key={i} className="whitespace-pre-line">{h.guest ? <b className="font-medium text-ink">{h.guest}: </b> : null}{h.day ? whenOf(h) : "Time to choose"}</span>)}</span>
        : <span className="whitespace-pre-line">{whenOf(hz)}</span>) : first ? whenOf(first) : "Choose your visit times",
      b.cancelReq ? null : (
        <div className="mt-3 grid gap-3">
          <ul className="grid gap-2">{prep.map((p) => <li key={p} className="flex gap-2.5 t-secondary"><Check className="mt-[3px] h-4 w-4 shrink-0 text-accentink" />{p}</li>)}</ul>
          <div className="flex flex-wrap gap-x-5 gap-y-1">
            <a className={LINKBTN} href={MAP_LINK} target="_blank" rel="noopener noreferrer">Directions</a>
            {T.length > 0 && <button type="button" className={LINKBTN} onClick={() => ics(b)}>Add to calendar</button>}
            <button type="button" className={LINKBTN} onClick={() => setOpen(isOpen("cancel") ? null : { ref: b.ref, kind: "cancel" })}>Cancel booking</button>
          </div>
          {isOpen("cancel") && (first && hoursTo({ day: first.day!, m: first.m! }) < 48
            ? <div className="rounded-[16px] bg-[#F4F7F4] p-4"><p className="t-secondary">Your visit is less than 48 hours away, so it can no longer be cancelled online for a refund. Call us on <a className="font-medium text-accentink" href={PHONE_HREF}>{PHONE}</a> and we will help.</p><button type="button" className="btn-secondary mt-3 min-h-10 px-5 font-14" onClick={() => setOpen(null)}>Keep my booking</button></div>
            : <div className="rounded-[16px] bg-[#F4F7F4] p-4"><p className="t-secondary">Cancel {b.ref}? {RULES.cancel} We call you to confirm.</p><div className="mt-3 flex flex-wrap gap-2.5"><button type="button" className="btn-primary btn-deep min-h-10 px-5 font-14" onClick={() => { save({ ...b, cancelReq: new Date().toISOString() }); setOpen(null); }}>Request cancellation</button><button type="button" className="btn-secondary min-h-10 px-5 font-14" onClick={() => setOpen(null)}>Keep my booking</button></div></div>)}
          {b.changed && <Note tone="ok">New time saved. We confirm it by message.</Note>}
        </div>
      )],
    ["Your visit", hz ? `About 150 minutes. Check in at reception, confirm your details and go through your health history. Reception gives you your Horizon wristband.${hz.meal ? " " + (hz.m! >= 600 ? "Meal served before 7:45 PM." : "Your meal is ready after your visit.") : ""}` : "Check in at reception, then your care team takes you to your room."],
    ["Your results", stage === 3 ? (hz ? "Your signed report was printed for you and is in Reports." : "Thank you for visiting.") : hz ? "Your physician takes you through every result before you leave. Your signed report is printed for you, and the same report opens in Reports." : "Book your next session whenever you like.",
      stage === 3 ? <div className="mt-3 flex flex-wrap gap-3"><Link href="/account/reports/" className="btn-primary btn-deep min-h-11">View your reports</Link><Link href="/longevity/book/#sessions" className="btn-secondary min-h-11">Book a recovery session</Link></div> : null],
  ];

  return (
    <article className="rounded-[28px] bg-white p-7 ring-1 ring-hair-strong max-[600px]:p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="t-title-lg">{title}</h2>
        <span className="t-caption">{first ? dayLabel(first.day!) + (lastDay !== first.day ? " to " + dayLabel(lastDay!) : "") + " · " : ""}{b.ref}{b.cancelReq ? " · cancellation requested" : ""}</span>
      </div>
      <ol className="mt-6 grid">
        {stops.map(([h, s, x], i) => (
          <li key={h} className="relative grid grid-cols-[32px_1fr] gap-4 pb-6 last:pb-0">
            {i < stops.length - 1 && <span aria-hidden className={cx("absolute left-[15px] top-8 bottom-0 w-[2px]", i < stage ? "bg-accentink" : "bg-hair-strong")} />}
            <span className={cx("relative grid h-8 w-8 place-items-center rounded-full font-14 font-semibold", i < stage ? "bg-accentink text-white" : i === stage ? "bg-ink text-white" : "bg-[#F1F4F1] text-ink-3")}>{i < stage ? <Check className="h-4 w-4" /> : i + 1}</span>
            <div className="min-w-0 pt-1">
              <h3 className={cx("t-label", i > stage && "text-ink-3")}>{h}</h3>
              <p className={cx("mt-0.5 t-secondary", i > stage && "text-ink-3")}>{s}</p>
              {i === stage && x}
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-6 grid border-t border-hair">
        {b.items.map((it, i) => {
          const sub = it.type === "card" ? `For ${(it.holderNames || []).join(", ") || "you"} · one year · ${CARDS.find((c) => c.id === it.id)?.who || ""}`
            : it.type === "addon" ? `${it.labWin != null ? it.when : "Home collection · Mr Yoda calls you to fix a time"}${it.guest ? " · for " + it.guest : ""}. Fulfilled by Mr Yoda: also under Orders.`
            : it.type === "request" ? `${it.when || "Request"} · our care team calls you${it.guest ? " · for " + it.guest : ""}`
            : it.day ? whenOf(it) + (it.guest ? " · for " + it.guest : "") : "Time to choose";
          const canChg = stage === 1 && !b.cancelReq && it.day && it.m != null && (it.type === "horizon" || it.type === "session");
          const soon = canChg && hoursTo({ day: it.day!, m: it.m! }) < 24;
          const flag = it.screen && ["review", "high"].includes(it.screen.state);
          return (
            <div key={i} className="border-b border-hair py-4 last:border-b-0">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0"><p className="t-label">{it.name}</p><p className="whitespace-pre-line t-caption">{sub}</p>
                  {flag && <p className="mt-1 flex items-start gap-1.5 t-caption text-[#6b4b12]"><InfoCircle className="mt-[2px] h-4 w-4 shrink-0" />Lounge doctor review before use. The doctor may suggest another session, or refund it in full if declined.</p>}
                </div>
                <span className="shrink-0 font-15 font-semibold tabular-nums">{inr(it.paid)}</span>
              </div>
              {canChg && (soon ? <p className="mt-2 t-caption">Less than 24 hours to go. To change the time, call <a className="font-medium text-accentink" href={PHONE_HREF}>{PHONE}</a>.</p>
                : <button type="button" className={cx(LINKBTN, "mt-1")} aria-expanded={isOpen("chg", i)} onClick={() => setOpen(isOpen("chg", i) ? null : { ref: b.ref, kind: "chg", i })}>{isOpen("chg", i) ? "Close" : "Change time"}</button>)}
              {isOpen("chg", i) && (
                <div className="mt-4 rounded-[20px] bg-[#F6FBF7] p-5 max-[600px]:p-4">
                  {it.type === "horizon"
                    ? <HorizonPicker it={{ ...it }} own={it} onPick={(day, m, place) => pick(it, day, m, place)} />
                    : <SlotPicker therapy={byId(it.id)!} day={it.day} self={it} cta="Save new time" onPick={(day, m) => pick(it, day, m)} />}
                </div>
              )}
            </div>
          );
        })}
        <div className="flex items-baseline justify-between pt-4"><span className="t-label">Paid, excluding GST</span><span className="t-price">{inr(b.total)}</span></div>
      </div>
    </article>
  );
}
