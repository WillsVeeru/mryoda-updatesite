"use client";

/* The Yoda Longevity checkout (pre-launch checkout.html, review 44), in Mr Yoda's design:
   1 Sign in (mobile and a one-time code: demo, any 6 digits), 2 Who is coming, 3 Date and time, 4 Payment (demo, nothing is charged),
   then the confirmation. Bookings are kept on this device (lib/longevity/store.ts); advanced tests are also saved as a Mr Yoda order,
   so they show under Orders in the Mr Yoda account. */

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ArrowRight, Chevron, InfoCircle } from "@/components/marketing/ui";
import { Wrap } from "@/components/marketing/Shared";
import { useAccount } from "@/context/account.context";
import { saveOrder, newOrderId, type Order } from "@/lib/orders";
import { DEV_QS, RULES, TEST_SAMPLE, dayLabel, hzWin, inr, label, labTxt, screenOf } from "@/lib/longevity/data";
import { bookings, digits, issues, memberCard, normFor, priceOf, saved, total, useVisitVersion, visit } from "@/lib/longevity/store";
import { addrOk, hqPeople, hzWhen, hzs, isTime, keyFor, labs, needAddr, problems, timed, type Addr, type HQ } from "@/lib/longevity/checkout";
import { FIELD, FLABEL } from "./FamilyDialog";
import { StepWho, cardNames } from "./StepWho";
import { StepTime, type SavedAddr } from "./StepTime";
import { usePeople } from "./usePeople";
import { VisitList } from "./VisitList";
import { cx } from "./ui";

const noop = () => () => {};
const ss = { get: (k: string) => { try { return sessionStorage.getItem(k); } catch { return null; } }, set: (k: string, v: string) => { try { sessionStorage.setItem(k, v); } catch { /* private */ } }, del: (k: string) => { try { sessionStorage.removeItem(k); } catch { /* private */ } } };
const sig = () => visit.items.map((i) => i.type + i.id).join("|");
const fullAddr = (a: Addr) => [a.flat, a.area, a.pin].map((x) => (x || "").trim()).filter(Boolean).join(", ");

interface Done { ref: string; free: boolean; mobile: string; email: string; reqs: boolean; review: boolean; hasHz: boolean; myT: boolean; facts: [string, React.ReactNode][] }

export function LongevityCheckout() {
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  useVisitVersion();
  const { hydrated, signOut, addresses, addAddress } = useAccount();
  const { user, people: P, person, me, meName, signIn, updateUser } = usePeople();
  const [step, setStepRaw] = useState(0);
  const [HQ, setHQraw] = useState<HQ>({});
  /* once Continue has been pressed, a step's problems are shown live: each one goes as soon as it is fixed */
  const [tried2, setTried2] = useState(false);
  const [tried3, setTried3] = useState(false);
  const [addr, setAddrRaw] = useState<Addr>({ flat: "", area: "", pin: "" });
  const [done, setDone] = useState<Done | null>(null);
  const [sideOpen, setSideOpen] = useState(false);
  const [method, setMethod] = useState("UPI");
  const lastSig = useRef("");
  const stepRefs = useRef<(HTMLElement | null)[]>([]);

  const signedIn = !!user && digits(user.phone).length === 10;
  const myDob = user?.dob || "";
  const email = user?.email || "";

  /* saved Mr Yoda addresses, in the booking's terms (line "flat, area" + PIN) */
  const savedAddrs: SavedAddr[] = addresses.map((a) => { const parts = a.line.split(",").map((x) => x.trim()).filter(Boolean); const area = parts.length > 1 ? parts.pop()! : a.city;
    return { id: a.id, label: a.label, flat: parts.join(", "), area, pin: a.pincode }; });

  const setHQ = (h: HQ) => { setHQraw(h); ss.set("yl-hq", JSON.stringify(h)); };
  const setAddr = (a: Addr) => { setAddrRaw(a); ss.set("yl-addr", JSON.stringify(a)); };
  const go = (n: number, scroll = true) => { setStepRaw(n); ss.set("yl-co-step", String(n)); if (scroll) requestAnimationFrame(() => stepRefs.current[n - 1]?.scrollIntoView({ behavior: "smooth", block: "start" })); };

  /* start: restore the step, the health answers and the address; a saved Mr Yoda address is the default */
  useEffect(() => {
    if (!mounted || !hydrated || step) return;
    try { setHQraw(JSON.parse(ss.get("yl-hq") || "{}")); } catch { /* none */ }
    let a: Addr | null = null; try { a = JSON.parse(ss.get("yl-addr") || "null"); } catch { /* none */ }
    if (!a && savedAddrs.length) { const x = savedAddrs.find((s) => addrOk(s)); if (x) a = { flat: x.flat, area: x.area, pin: x.pin, savedId: x.id, label: x.label }; }
    if (a) setAddrRaw(a);
    lastSig.current = sig();
    const was = Number(ss.get("yl-co-step") || 0);
    setStepRaw(!signedIn ? 1 : was >= 2 ? was : 2);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted, hydrated]);

  /* something added or removed in the visit panel: back to step 2 from payment */
  useEffect(() => { const s = sig(); if (s !== lastSig.current) { lastSig.current = s; if (step === 4) go(2, false); } });

  if (!mounted || !hydrated || (!step && visit.items.length && !done)) return <Wrap className="min-h-[70vh] pt-14">{null}</Wrap>;

  if (done) return <Confirmation d={done} />;
  if (!visit.items.length) return (
    <Wrap className="pb-28 pt-14 max-[600px]:pt-8">
      <h1 className="t-h2">Checkout.</h1>
      <div className="mt-10 max-w-[560px]">
        <h2 className="t-title-lg">Your visit is empty.</h2>
        <p className="mt-3 t-body text-ink-2">Book a Horizon assessment or a single session, then come back here to pay.</p>
        <div className="mt-7 flex flex-wrap gap-3"><Link href="/longevity/book/#horizon" className="btn-primary btn-deep min-h-12">Book your Horizon</Link><Link href="/longevity/book/#sessions" className="btn-secondary min-h-12">Book a session</Link></div>
      </div>
    </Wrap>
  );

  /* commit: names on the items, health screening per session, addresses, the card's people (pre-launch commit()) */
  const commit = () => {
    const HP = hqPeople(meName);
    visit.items.forEach((it) => { const p = HP.find((x) => x.key === keyFor(it, meName)); if (!p || !DEV_QS[it.id]) return;
      it.screen = { id: it.id, state: screenOf(it.id, HQ[p.key]), answers: Object.fromEntries(DEV_QS[it.id].map((q) => [q, (HQ[p.key] || {})[q]])) }; });
    normFor(P);
    visit.items.forEach((it) => { const p = person(it.pid); if (p) { it.guest = p.me ? meName : p.name; if (!p.me) it.guestDob = p.dob; } });
    visit.items.forEach((it) => { if (it.type === "addon" && it.labWin != null) it.addr = fullAddr(addr); if (it.type === "horizon") { it.addr = fullAddr(addr); it.when = hzWhen(it); } });
    const c = visit.items.find((i) => i.type === "card"); if (c) cardNames(c, P, meName);
    visit.emit(); lastSig.current = sig();
  };
  const all = () => problems({ P, meName, email, myDob, HQ, addr });
  const live = all(), err2 = tried2 ? live.filter((t) => !isTime(t)) : [], err3 = tried3 ? live.filter(isTime) : [];
  const next2 = () => { setTried2(true); if (live.some((t) => !isTime(t))) return; commit(); go(3); };
  const next3 = () => { if (live.some((t) => !isTime(t))) { setTried2(true); go(2); return; } setTried3(true); if (live.some(isTime)) return; commit(); go(4); };

  const T = total(me), free = T === 0, iss = issues(true);
  const pay = () => {
    const a = all();
    if (iss.length || a.length) { if (a.some((t) => !isTime(t))) { setTried2(true); go(2); } else { setTried3(true); go(3); } return; }
    commit();
    const ref = "YL-" + Math.random().toString(36).slice(2, 8).toUpperCase(), mob = digits(user?.phone), items = visit.items;
    bookings.add({ ref, mobile: mob, made: new Date().toISOString(), items: items.map((it) => ({ ...it, paid: priceOf(it, me) })), total: T });
    /* a new collection address is saved to the Mr Yoda account, as the pre-launch site saved it to the guest's addresses */
    if (needAddr() && !addr.savedId && addrOk(addr)) addAddress({ label: savedAddrs.length ? `Address ${savedAddrs.length + 1}` : "Home", line: `${addr.flat.trim()}, ${addr.area.trim()}`, city: "Hyderabad", state: "Telangana", pincode: addr.pin.trim() });
    /* advanced tests are carried out by Mr Yoda: also a Mr Yoda order, under Orders */
    const L = labs();
    if (L.length) {
      const sub = L.reduce((s, t) => s + t.price, 0);
      const order: Order = { id: newOrderId(), createdAt: Date.now(), country: "India",
        items: L.map((t) => ({ id: t.id, name: t.name, qty: 1, unit: t.price, source: "Yoda Longevity", sample: TEST_SAMPLE[t.id] || "Blood", memberName: t.guest || meName, collection: { date: t.labDay, slot: t.labWin != null ? labTxt(t.labWin) : undefined } })),
        subtotal: sub, savings: 0, fee: 0, total: sub, collection: { type: "home", label: fullAddr(addr), date: L[0].labDay, slot: L[0].labWin != null ? labTxt(L[0].labWin) : undefined },
        contact: { name: meName, email, phone: "+91 " + mob }, payment: { method } };
      saveOrder(order);
    }
    const review = items.some((i) => i.screen && ["review", "high"].includes(i.screen.state));
    const facts: [string, React.ReactNode][] = [];
    { const TT = timed().slice().sort((x, y) => (x.day + String(1e4 + x.m)).localeCompare(y.day + String(1e4 + y.m)));
      [...new Set(TT.map((t) => t.day))].forEach((d) => facts.push([dayLabel(d), <span key={d} className="grid gap-1">{TT.filter((t) => t.day === d).map((t, i) => <span key={i}><b className="font-semibold tabular-nums">{t.it.type === "horizon" ? hzWin(t.m) : label(t.m)}</b> {t.name}{t.it.guest ? " · " + t.it.guest : ""}</span>)}</span>])); }
    { const seen = new Set<string>(), manyP = new Set(items.filter((i) => i.pid).map((i) => i.pid)).size > 1;
      const keyOf = (h: (typeof items)[number]) => [h.day, h.fast || "", h.col, h.colDay || ""].join("|");
      hzs().forEach((h) => { const k = keyOf(h); if (seen.has(k)) return; seen.add(k);
        /* one home visit can cover several guests: name them all */
        const who = [...new Set(hzs().filter((x) => keyOf(x) === k).map((x) => x.guest || "you"))].join(", ");
        const mm = /home collection (.+)$/.exec(h.when || "");
        if (h.fast === "skip") facts.push(["Fasting sample", "Skipped. Those results will not be in your report."]);
        else if (h.fast === "lounge") facts.push(["Fasting sample", "At the lounge when you arrive"]);
        else if (mm) facts.push(["Home sample collection", (h.colDay && h.colDay !== h.day ? "" : dayLabel(h.day!) + ", ") + mm[1] + (h.addr ? " at " + h.addr : "") + (manyP ? " · for " + who : "")]); });
      labs().forEach((t) => facts.push([t.name, (t.when || "Home collection") + (t.addr ? " at " + t.addr : "") + (manyP ? " · for " + (t.guest || "you") : "") + ". Mr Yoda confirms the exact time."]));
      items.filter((i) => i.type === "request").forEach((r) => facts.push([r.name, "Consultation request. Our care team calls you to set a time."]));
      const c = items.find((i) => i.type === "card"); if (c) { const until = new Date(Date.now() + 365 * 864e5).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
        facts.push([c.name, `${(c.holderNames || []).length ? "For " + c.holderNames!.join(", ") + ". " : ""}Valid until ${until}.`]); } }
    if (!free) facts.push(["Paid", inr(T) + ", excluding GST · demo payment, nothing was charged"]);
    setDone({ ref, free, mobile: mob, email, reqs: items.some((i) => i.type === "request"), review, hasHz: hzs().length > 0, myT: L.length > 0, facts });
    visit.clear(); ss.del("yl-co-step"); ss.del("yl-hq"); ss.del("yl-addr");
    window.scrollTo(0, 0);
  };

  const whoSum = [...new Set(visit.items.filter((i) => i.type !== "card").map((i) => { const p = person(i.pid); return p ? (p.me ? meName || "You" : p.name) : ""; }).filter(Boolean))].join(", ");
  const timeSum = [...new Set(timed().map((t) => t.day))].sort().map(dayLabel).join(", ");
  const STEPS: { n: number; title: string; sum: string; body: React.ReactNode; edit?: boolean }[] = [
    { n: 1, title: "Sign in", sum: signedIn ? `+91 ${digits(user?.phone)}` : "", body: <SignIn onDone={(mob) => { if (user) updateUser({ phone: "+91 " + mob }); else signIn({ phone: "+91 " + mob }); go(2); }} /> },
    { n: 2, title: "Who is coming", sum: whoSum, edit: true, body: <StepWho HQ={HQ} setHQ={setHQ} err={err2} onContinue={next2} /> },
    { n: 3, title: "Date and time", sum: timeSum, edit: true, body: <StepTime addr={addr} setAddr={setAddr} saved={savedAddrs} err={err3} onContinue={next3} /> },
    { n: 4, title: free ? "Send your request" : "Payment", sum: "", body: (
      <div>
        {iss.length > 0 && <div role="alert" className="mb-5 grid gap-1.5 rounded-[16px] bg-attention-tint px-5 py-4 font-14 font-medium text-attention">{iss.map((t) => <p key={t}>{t}</p>)}</div>}
        {!free && (
          <fieldset>
            <legend className="mb-3 t-label">How you pay</legend>
            <div className="flex flex-wrap gap-2.5">
              {["UPI", "Card", "Net banking"].map((m) => (
                <label key={m} className={cx("flex min-h-12 cursor-pointer items-center gap-2.5 rounded-full border px-5 font-15 font-medium transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accentink", method === m ? "border-accentink bg-[#ecf7ee]" : "border-hair-strong bg-white hover:bg-[#F6FBF7]")}>
                  <input type="radio" name="pm" className="h-4 w-4 accent-[#08711F]" checked={method === m} onChange={() => setMethod(m)} />{m}
                </label>
              ))}
            </div>
            <p className="mt-3 flex items-center gap-2 t-caption"><InfoCircle className="h-4 w-4 shrink-0" />Demo payment: nothing is charged and no card or UPI details are asked for.</p>
          </fieldset>
        )}
        <button type="button" disabled={iss.length > 0} onClick={pay} className="btn-primary btn-deep mt-6 min-h-12 px-8 disabled:cursor-not-allowed disabled:opacity-40">{free ? "Send request" : `Pay ${inr(T)}`}</button>
        <p className="mt-4 max-w-[640px] t-caption">Prices exclude GST. GST as applicable is added at payment. Your care team confirms each session is suitable for you before it starts. Change a time up to 24 hours before; cancel up to 48 hours before for a full refund to the way you paid.</p>
      </div>
    ) },
  ];

  const sv = saved(me), mc = memberCard(user?.phone), n = visit.items.length;
  const summary = (
    <>
      <VisitList compact />
      {sv > 0 && <div className="mt-4 flex justify-between gap-3 t-caption"><span>Member price with your {(visit.items.find((i) => i.type === "card") || mc)?.name}</span><span className="tabular-nums">− {inr(sv)}</span></div>}
      <div className="mt-4 flex items-baseline justify-between border-t border-hair pt-4"><span className="t-label">Total</span><span className="t-price">{inr(T)}</span></div>
      <p className="mt-1 t-caption">GST may apply and is added at payment.</p>
      <Link href="/longevity/book/#sessions" className="mt-4 inline-flex min-h-10 items-center gap-1.5 font-14 font-medium text-accentink hover:underline">Add more to your visit <ArrowRight className="h-4 w-4" /></Link>
    </>
  );

  return (
    <Wrap className="pb-28 pt-12 max-[600px]:pt-6">
      <h1 className="t-h2">Checkout.</h1>
      <div className="mt-8 grid grid-cols-[minmax(0,1fr)_380px] items-start gap-10 max-[1000px]:grid-cols-1 max-[1000px]:gap-5">
        {/* summary: a bar that opens on small screens, a sticky card beside the steps on large ones */}
        <aside aria-label="Your visit" className="order-2 sticky top-[100px] rounded-[28px] bg-white p-6 ring-1 ring-hair-strong max-[1000px]:static max-[1000px]:order-1 max-[1000px]:p-0 max-[1000px]:ring-0 max-[1000px]:bg-transparent">
          <button type="button" aria-expanded={sideOpen} aria-controls="co-side" onClick={() => setSideOpen(!sideOpen)} className="hidden w-full items-center justify-between gap-3 rounded-[18px] bg-white px-5 py-4 ring-1 ring-hair-strong max-[1000px]:flex">
            <span className="t-label">Your visit · {n} {n === 1 ? "item" : "items"}</span>
            <span className="flex items-center gap-2 font-15 font-semibold tabular-nums">{inr(T)}<Chevron className={cx("h-4 w-4 transition-transform", sideOpen && "rotate-180")} /></span>
          </button>
          <h2 className="mb-3 t-title max-[1000px]:hidden">Your visit</h2>
          <div id="co-side" className={cx("max-[1000px]:mt-2 max-[1000px]:rounded-[18px] max-[1000px]:bg-white max-[1000px]:p-5 max-[1000px]:ring-1 max-[1000px]:ring-hair-strong", !sideOpen && "max-[1000px]:hidden")}>{summary}</div>
        </aside>

        <ol className="order-1 grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4 max-[1000px]:order-2">
          {STEPS.map((s) => {
            const on = step === s.n, past = step > s.n;
            return (
              <li key={s.n} ref={(el) => { stepRefs.current[s.n - 1] = el; }} className={cx("min-w-0 scroll-mt-[100px] rounded-[28px] bg-white ring-1 transition-shadow", on ? "p-8 ring-hair-strong shadow-[0_18px_50px_-34px_rgba(10,23,18,.35)] max-[600px]:p-5" : "px-8 py-5 ring-hair max-[600px]:px-5")}>
                <div className="flex items-center gap-4">
                  <span className={cx("grid h-8 w-8 shrink-0 place-items-center rounded-full font-14 font-semibold", past ? "bg-accentink text-white" : on ? "bg-ink text-white" : "bg-[#F1F4F1] text-ink-3")}>{past ? "✓" : s.n}</span>
                  <h2 className={cx("t-title", !on && !past && "text-ink-3")}>{s.title}</h2>
                  {past && s.sum && <span className="ml-auto min-w-0 truncate t-caption max-[600px]:hidden">{s.sum}</span>}
                  {past && s.n === 1 && <button type="button" onClick={() => { signOut(); ss.del("yl-co-step"); go(1, false); }} className={cx("shrink-0 font-14 font-medium text-accentink hover:underline", !s.sum && "ml-auto")}>Change</button>}
                  {past && s.edit && <button type="button" onClick={() => go(s.n)} className={cx("shrink-0 font-14 font-medium text-accentink hover:underline", !s.sum && "ml-auto", "max-[600px]:ml-auto")}>Edit</button>}
                </div>
                {on && <div className="mt-6">{s.body}</div>}
              </li>
            );
          })}
        </ol>
      </div>
    </Wrap>
  );
}

/* step 1: mobile number and a one-time code (demo: any 6 digits; nothing is sent) */
function SignIn({ onDone }: { onDone: (mob: string) => void }) {
  const [mob, setMob] = useState(""), [sent, setSent] = useState(false), [code, setCode] = useState(""), [err, setErr] = useState("");
  const send = () => { if (!/^[6-9]\d{9}$/.test(mob)) return setErr("Enter your 10-digit mobile number."); setErr(""); setSent(true); };
  const verify = () => { if (!/^\d{6}$/.test(code)) return setErr("Enter the 6-digit code."); onDone(mob); };
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (sent) verify(); else send(); }} className="grid max-w-[440px] gap-4">
      <p className="t-secondary">Sign in with your mobile number to book. Your bookings and reports stay in your Mr Yoda account.</p>
      <div>
        <label htmlFor="co-mob" className={FLABEL}>Mobile number</label>
        <div className="flex items-center gap-2"><span className="grid min-h-12 place-items-center rounded-[14px] bg-[#F4F7F4] px-3.5 font-15 font-medium text-ink-2">+91</span>
          <input id="co-mob" type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={10} value={mob} disabled={sent} onChange={(e) => setMob(e.target.value.replace(/\D/g, ""))} className={FIELD} /></div>
      </div>
      {sent && (
        <div>
          <label htmlFor="co-otp" className={FLABEL}>6-digit code</label>
          <input id="co-otp" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} autoFocus onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} className={cx(FIELD, "tracking-[.3em]")} />
          <p className="mt-2 t-caption">Demo: any 6 digits work; no message is sent. <button type="button" onClick={() => { setSent(false); setCode(""); }} className="font-medium text-accentink hover:underline">Change number</button></p>
        </div>
      )}
      {err && <p role="alert" className="font-14 font-medium text-attention">{err}</p>}
      <button type="submit" className="btn-primary btn-deep min-h-12 justify-self-start px-8">{sent ? "Verify and continue" : "Send code"}</button>
    </form>
  );
}

function Confirmation({ d }: { d: Done }) {
  return (
    <Wrap className="pb-28 pt-14 max-[600px]:pt-8">
      <div className="mx-auto max-w-[720px] rounded-[28px] bg-white p-10 ring-1 ring-hair-strong max-[600px]:p-6">
        <p className="t-caption">Booking reference</p>
        <p className="mt-1 font-mono text-[22px] font-semibold tracking-wider text-accentink">{d.ref}</p>
        <h1 className="mt-6 t-h2">{d.free ? "Request sent." : "You are booked."}</h1>
        <p className="mt-4 t-body text-ink-2">
          We have sent your {d.free ? "request" : "booking details and preparation notes"} to +91 {d.mobile}{d.email ? " and " + d.email : ""}.
          {d.reqs && " Our care team calls you about your requests to set a time."}
          {d.review && " The lounge doctor reviews your health answers before your session and may suggest another one."}
          {d.hasHz && ` ${RULES.fasting} Reception gives you your Horizon wristband when you arrive.`}
          {d.myT && " Mr Yoda carries out your advanced tests. They also show in your Mr Yoda account under Orders."}
        </p>
        {d.facts.length > 0 && (
          <dl className="mt-8 grid border-t border-hair">
            {d.facts.map(([k, v], i) => <div key={i} className="grid grid-cols-[180px_1fr] gap-4 border-b border-hair py-3.5 max-[600px]:grid-cols-1 max-[600px]:gap-1"><dt className="t-label">{k}</dt><dd className="t-secondary">{v}</dd></div>)}
          </dl>
        )}
        <div className="mt-8 flex flex-wrap gap-3"><Link href="/account/longevity/" className="btn-primary btn-deep min-h-12">View my bookings</Link><Link href="/longevity/" className="btn-secondary min-h-12">Back to Yoda Longevity</Link></div>
      </div>
    </Wrap>
  );
}

