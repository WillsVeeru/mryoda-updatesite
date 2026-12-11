"use client";

/* /longevity/book: the pre-launch booking page (review 44, booking/index.html) in Mr Yoda's design. Five tabs, with the hash
   as the tab so menu links and Back work: Horizon, Wellness sessions, Treatments, Membership, Advanced tests. Everything is
   added to "Your visit" in one tap; who it is for, dates and times are chosen at checkout (7 Dec, fewer clicks). */

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ArrowRight, Check, InfoCircle } from "@/components/marketing/ui";
import { Wrap } from "@/components/marketing/Shared";
import {
  CARDS, CLINICAL, CLIN_GROUPS, GROUPS, HORIZONS, HZ_MIN, PHONE, PHONE_HREF, RULES, TESTS, TEST_GROUPS, THERAPIES, bookable, byId, fromOf, inr,
  type Clinical, type Therapy,
} from "@/lib/longevity/data";
import { addHorizon, memberCard, useVisitVersion, visit, type VisitItem } from "@/lib/longevity/store";
import { usePeople } from "./usePeople";
import { Chip, Panel, cx, openVisit, toast } from "./ui";
import { PCard, cardTilt } from "./PCard";

const TABS = [["horizon", "Horizon"], ["sessions", "Wellness sessions"], ["clinical", "Treatments"], ["membership", "Membership"], ["tests", "Advanced tests"]] as const;
type Tab = (typeof TABS)[number][0];
const noop = () => () => {};
const H2 = "t-h3";
const INTRO = "mt-3 max-w-[640px] t-lead";

/* "Add to your visit" turns to "Added" while the item is in the visit; tapping it then opens the visit (7 Dec) */
function AddBtn({ type, id, onAdd, ghost, label = "Add to your visit", className }: { type: VisitItem["type"]; id: string; onAdd: () => void; ghost?: boolean; label?: string; className?: string }) {
  useVisitVersion();
  const n = visit.items.filter((i) => i.type === type && i.id === id).length;
  return (
    <button type="button" onClick={n ? openVisit : onAdd} aria-label={n ? `Added to your visit${n > 1 ? `, ${n} guests` : ""}. Open your visit` : undefined}
      className={cx(n ? "btn-secondary border-accentink text-accentink" : ghost ? "btn-secondary" : "btn-primary btn-deep", "min-h-11 whitespace-nowrap px-5 py-2.5 font-14", className)}>
      {n ? <><Check className="h-4 w-4" />Added{n > 1 ? ` · ${n}` : ""}</> : label}
    </button>
  );
}

function Row({ img, title, line, price, sub, action, target }: { img?: string; title: string; line: string; price: React.ReactNode; sub?: string; action: React.ReactNode; target: string }) {
  return (
    <div data-target={target} className={cx("grid items-center gap-x-8 border-b border-hair py-6 last:border-b-0 scroll-mt-[160px] rounded-[4px] transition-[background-color] duration-700 data-[flash=true]:bg-[#ecf7ee]",
      img ? "grid-cols-[168px_minmax(0,1fr)_150px_196px] max-[980px]:grid-cols-[128px_minmax(0,1fr)_auto_180px] max-[600px]:grid-cols-[96px_minmax(0,1fr)] max-[600px]:gap-x-4" : "grid-cols-[minmax(0,1fr)_150px_196px] max-[980px]:grid-cols-[minmax(0,1fr)_auto_180px] max-[600px]:grid-cols-1")}>
      {img && <img src={img} alt="" loading="lazy" className="aspect-[4/3] w-full rounded-[16px] object-cover max-[600px]:row-span-3 max-[600px]:self-start" />}
      <div className="min-w-0"><h4 className="t-title-sm">{title}</h4><p className={cx("mt-1.5 max-w-[560px] t-secondary", img && "max-[600px]:hidden")}>{line}</p></div>
      <p className="text-right tabular-nums max-[600px]:mt-1 max-[600px]:text-left"><b className="block font-semibold text-[20px] text-ink max-[600px]:inline max-[600px]:text-[17px]">{price}</b>{sub && <span className="t-caption max-[600px]:ml-1.5">{sub}</span>}</p>
      <div className="max-[600px]:mt-3 [&>button]:w-full">{action}</div>
    </div>
  );
}

function Group({ id, name, line, children }: { id: string; name: string; line?: string; children: React.ReactNode }) {
  return (
    <section data-g={id} className="border-t border-hair-strong">
      <div className="pb-2 pt-12 max-[600px]:pt-9"><h3 className="t-title-lg">{name}</h3>{line && <p className="mt-2 t-secondary">{line}</p>}</div>
      {children}
    </section>
  );
}

function Chips({ list, cur, onPick }: { list: readonly { id: string; name: string }[]; cur: string; onPick: (id: string) => void }) {
  return (
    <div data-lenis-prevent-horizontal className="mt-8 flex gap-2 max-[600px]:-mx-[var(--gutter)] max-[600px]:overflow-x-auto max-[600px]:px-[var(--gutter)] max-[600px]:[scrollbar-width:none] max-[600px]:[&::-webkit-scrollbar]:hidden min-[601px]:flex-wrap">
      {[{ id: "all", name: "All" }, ...list].map((g) => <Chip key={g.id} on={cur === g.id} aria-pressed={cur === g.id} onClick={() => onPick(g.id)}>{g.name}</Chip>)}
    </div>
  );
}

export function BookPage() {
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  const [tab, setTab] = useState<Tab>("horizon");
  const [sF, setSF] = useState("all"), [cF, setCF] = useState("all"), [tF, setTF] = useState("all");
  const [panel, setPanel] = useState<{ kind: "enq"; t: Therapy } | { kind: "clin"; c: Clinical } | null>(null);
  const [opt, setOpt] = useState(0);
  const { me } = usePeople();
  const tabsRef = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState(false);

  const goto = useCallback((tgt: string) => {
    const el = document.querySelector<HTMLElement>(`[data-target="${CSS.escape(tgt)}"]`) || document.querySelector<HTMLElement>(`[data-pane]:not([hidden]) [data-g="${CSS.escape(tgt)}"]`);
    if (!el) return;
    const y = el.getBoundingClientRect().top + scrollY - 150;
    scrollTo({ top: Math.max(0, y), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    el.dataset.flash = "true"; setTimeout(() => { el.dataset.flash = "false"; }, 1400);
  }, []);
  const show = useCallback((hash: string, scroll = false) => {
    const [k0, tgt] = hash.split("/");
    const k = (TABS.some(([x]) => x === k0) ? k0 : "horizon") as Tab;
    setTab(k);
    if (tgt && /^[\w-]+$/.test(tgt)) setTimeout(() => goto(tgt), 80);
    else if (scroll && tabsRef.current) { const y = tabsRef.current.getBoundingClientRect().top + scrollY - 76; if (scrollY > y) scrollTo({ top: y }); }
  }, [goto]);
  useEffect(() => {
    show(location.hash.slice(1));
    const h = new URLSearchParams(location.search).get("h"); if (h && HORIZONS.some((x) => x.id === h)) setTimeout(() => goto("hz-" + h), 120);
    const on = () => show(location.hash.slice(1), true);
    addEventListener("hashchange", on); return () => removeEventListener("hashchange", on);
  }, [show, goto]);
  const pick = (k: Tab) => { history.replaceState(null, "", "#" + k); show(k, true); };
  useEffect(() => {
    const tb = tabsRef.current?.querySelector<HTMLElement>("[role=tablist]"); if (!tb) return;
    const upd = () => setMore(tb.scrollLeft + tb.clientWidth < tb.scrollWidth - 4);
    upd(); tb.addEventListener("scroll", upd, { passive: true }); addEventListener("resize", upd);
    return () => { tb.removeEventListener("scroll", upd); removeEventListener("resize", upd); };
  }, [mounted]);
  /* phones: keep the chosen tab in view in the scrolling tab bar (e.g. a link to #tests) */
  useEffect(() => {
    const tb = tabsRef.current?.querySelector<HTMLElement>("[role=tablist]"), b = document.getElementById("t-" + tab); if (!tb || !b) return;
    const x = b.getBoundingClientRect().left - tb.getBoundingClientRect().left + tb.scrollLeft;
    if (x < tb.scrollLeft || x + b.offsetWidth > tb.scrollLeft + tb.clientWidth - 48) tb.scrollTo({ left: Math.max(0, x - 24), behavior: "smooth" });
  }, [tab, mounted]);

  const addHz = (h: (typeof HORIZONS)[number]) => { addHorizon(h); toast(`${h.name} added. Choose who it is for and the time at checkout.`); };
  /* a session goes in without a time; the time is chosen at checkout, after the health questions (Chaitanya, 7 Dec) */
  const addSession = (t: Therapy) => { visit.add({ type: "session", id: t.id, unit: t.id, name: t.name, price: t.fee!, dur: t.min, day: null, m: null, when: "Time chosen at checkout" }); toast(`${t.name} added. Choose the time at checkout.`); };
  const addTest = (t: (typeof TESTS)[number]) => {
    if (visit.items.some((i) => i.type === "addon" && i.id === t.id)) { toast(`${t.name} is already in your visit`); return; }
    visit.add({ type: "addon", id: t.id, name: t.name, price: t.price, when: "Advanced test" }); toast(`${t.name} added. Choose a home collection window at checkout.`);
  };
  const addCard = (k: (typeof CARDS)[number]) => {
    const mc = memberCard(me.mobile); if (mc) { toast(`You already have the ${mc.name}, valid until ${mc.untilLabel}`, true); return; }
    if (visit.items.some((i) => i.type === "card")) { toast("Your visit already has a card", true); return; }
    visit.add({ type: "card", id: k.id, name: `${k.name} card`, price: k.price, when: `${k.who} · one year` }); toast(`${k.name} card added. Member prices now apply to sessions.`);
  };
  const addRequest = (r: Partial<VisitItem> & { id: string; name: string }) => {
    if (visit.items.some((i) => i.type === "request" && i.id === r.id && i.opt === r.opt)) { toast(`${r.name} is already in your visit`); return; }
    visit.add({ type: "request", price: 0, ...r }); setPanel(null); toast(`${r.name} request added`);
  };

  return (
    <>
      <Wrap className="grid grid-cols-[1.1fr_1fr] items-end gap-12 pb-10 pt-[clamp(40px,6vw,96px)] max-[980px]:grid-cols-1 max-[980px]:gap-4">
        <div><p className="t-eyebrow">Yoda Longevity · Madhapur, Hyderabad</p><h1 className="mt-4 t-h2">Book your visit.</h1></div>
        <p className="max-w-[460px] t-lead">Horizon assessments, wellness sessions, treatments, membership and advanced tests. Add what you need to your visit and check out once.</p>
      </Wrap>

      <div ref={tabsRef} className="sticky top-[76px] z-30 border-b border-hair-strong bg-white/95 backdrop-blur max-[600px]:top-[70px]">
        <Wrap className="relative">
          <div role="tablist" aria-label="What to book" data-lenis-prevent-horizontal className="flex gap-9 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden max-[600px]:gap-6"
            onKeyDown={(e) => { if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return; const i = TABS.findIndex(([x]) => x === tab); const n = TABS[(i + (e.key === "ArrowRight" ? 1 : TABS.length - 1)) % TABS.length][0]; pick(n); document.getElementById("t-" + n)?.focus(); }}>
            {TABS.map(([k, t]) => (
              <button key={k} id={"t-" + k} role="tab" aria-selected={tab === k} aria-controls={"p-" + k} tabIndex={tab === k ? 0 : -1} type="button" onClick={() => pick(k)}
                className={cx("relative h-14 shrink-0 whitespace-nowrap font-15 font-medium transition-colors", tab === k ? "text-ink" : "text-ink-2 hover:text-ink")}>
                {t}{tab === k && <span aria-hidden className="absolute inset-x-0 bottom-0 h-[3px] rounded-full bg-brand" />}
              </button>
            ))}
          </div>
          {more && <span aria-hidden className="pointer-events-none absolute inset-y-0 right-0 grid w-16 place-items-center bg-gradient-to-r from-transparent to-white to-55% pl-6 text-ink-3"><ArrowRight className="h-4 w-4" /></span>}
        </Wrap>
      </div>

      {/* Horizon */}
      <section data-pane id="p-horizon" role="tabpanel" aria-labelledby="t-horizon" hidden={tab !== "horizon"} className="pt-16 max-[600px]:pt-10">
        <Wrap>
          <h2 className={H2}>Horizon assessment.</h2>
          <p className={INTRO}>CT imaging, heart and fitness tests and a full lab panel, read by one physician. Your visit takes about 150 minutes.</p>
          <div className="mt-10 grid grid-cols-3 gap-6 max-[980px]:grid-cols-1">
            {HORIZONS.map((h) => (
              <article key={h.id} data-target={"hz-" + h.id} className="group flex flex-col overflow-hidden rounded-[28px] bg-white ring-1 ring-hair-strong transition-shadow data-[flash=true]:ring-2 data-[flash=true]:ring-brand max-[600px]:rounded-[24px]">
                <a href={h.page} aria-label={`${h.name}: full details`} className="relative block overflow-hidden">
                  <img src={h.img} alt="" className="aspect-[4/3.4] w-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.03] max-[600px]:aspect-[16/9] max-[600px]:object-[50%_20%]" />
                  <span aria-hidden className="absolute right-4 top-4 grid h-11 w-11 -rotate-45 place-items-center rounded-full bg-white text-ink opacity-0 transition-opacity group-hover:opacity-100 [@media(hover:none)]:opacity-100"><ArrowRight className="h-5 w-5" /></span>
                </a>
                <div className="flex flex-1 flex-col gap-2 p-7 max-[600px]:p-5">
                  <h3 className="t-title-lg"><a href={h.page} className="hover:underline underline-offset-4">{h.name}</a></h3>
                  <p className="t-secondary">{h.tags}</p>
                  <p className="mt-1 self-start rounded-full bg-[#ecf7ee] px-3 py-1 t-chip text-accentink">Founding offer</p>
                  <div className="mt-auto grid gap-4 pt-6">
                    <span><span className="t-price text-[28px]">{inr(h.price)}</span><s className="ml-2.5 t-price-was">{inr(h.list)}</s></span>
                    {mounted && <AddBtn type="horizon" id={h.id} onAdd={() => addHz(h)} className="min-h-12 w-full" />}
                  </div>
                </div>
              </article>
            ))}
          </div>
          <ul className="mt-8 grid grid-cols-3 gap-6 max-[980px]:grid-cols-1 max-[980px]:gap-0">
            {[RULES.fasting, `${RULES.change} ${RULES.cancel}`, "A complimentary meal with your Horizon. Add tests from the Advanced tests tab."].map((t) => (
              <li key={t} className="flex items-start gap-3 border-t border-hair-strong pt-5 t-secondary max-[980px]:py-4"><InfoCircle className="mt-[3px] h-4 w-4 shrink-0 text-accentink" /><span>{t}</span></li>
            ))}
          </ul>
          <div className="mt-24 grid grid-cols-2 items-center gap-20 max-[980px]:mt-16 max-[980px]:grid-cols-1 max-[980px]:gap-8">
            <img src="/longevity/sessions/sauna.webp" alt="" loading="lazy" className="aspect-[4/3] w-full rounded-[28px] object-cover max-[600px]:rounded-[20px]" />
            <div>
              <h2 className={H2}>Stay for a session.</h2>
              <p className={INTRO}>Add a wellness session on the same day, after your assessment. Each session has its own time.</p>
              <ul className="mt-6 mb-7 border-t border-hair-strong">
                {(["sauna", "compression", "hbot"] as const).map((id) => { const t = byId(id)!; return (
                  <li key={id} className="flex items-center justify-between gap-4 border-b border-hair-strong py-3 max-[600px]:flex-wrap">
                    <span className="t-label">{t.name}</span>
                    <span className="flex items-center gap-4"><span className="font-semibold tabular-nums text-ink">{inr(t.fee!)}</span>{mounted && <AddBtn type="session" id={id} ghost onAdd={() => addSession(t)} />}</span>
                  </li>); })}
              </ul>
              <button type="button" onClick={() => pick("sessions")} className="btn-secondary min-h-12">See all {bookable().length} sessions <ArrowRight className="h-4 w-4" /></button>
            </div>
          </div>
        </Wrap>
      </section>

      {/* Wellness sessions */}
      <section data-pane id="p-sessions" role="tabpanel" aria-labelledby="t-sessions" hidden={tab !== "sessions"} className="pt-16 max-[600px]:pt-10">
        <Wrap>
          <h2 className={H2}>Wellness sessions.</h2>
          <p className={INTRO}>Book a single session at the listed fee. Every session is supervised, and your care team checks it suits you before you start.</p>
          <Chips list={GROUPS} cur={sF} onPick={setSF} />
          <div className="mt-6">
            {GROUPS.filter((g) => sF === "all" || g.id === sF).map((g) => (
              <Group key={g.id} id={g.id} name={g.name} line={g.line}>
                {THERAPIES.filter((t) => t.group === g.id).map((t) => (
                  <Row key={t.id} target={t.id} img={t.img} title={t.name} line={t.line} price={t.fee ? inr(t.fee) : "Fee on enquiry"} sub={t.fee ? "a visit" : undefined}
                    action={t.enq ? <button type="button" onClick={() => setPanel({ kind: "enq", t })} className="btn-secondary min-h-11 px-5 py-2.5 font-14">Enquire</button> : mounted ? <AddBtn type="session" id={t.id} onAdd={() => addSession(t)} /> : null} />
                ))}
              </Group>
            ))}
          </div>
        </Wrap>
      </section>

      {/* Treatments (was Clinical programmes; renamed 7 Dec) */}
      <section data-pane id="p-clinical" role="tabpanel" aria-labelledby="t-clinical" hidden={tab !== "clinical"} className="pt-16 max-[600px]:pt-10">
        <Wrap>
          <h2 className={H2}>Treatments.</h2>
          <p className={INTRO}>Choose a treatment to request a consultation. There is no charge now: your clinician confirms it suits you, then the plan, fee and times.</p>
          <Chips list={CLIN_GROUPS} cur={cF} onPick={setCF} />
          <div className="mt-6">
            {CLIN_GROUPS.filter((g) => cF === "all" || g.id === cF).map((g) => (
              <Group key={g.id} id={g.id} name={g.name} line={g.line}>
                {CLINICAL.filter((c) => c.g === g.id).map((c) => { const f = fromOf(c); return (
                  <Row key={c.id} target={c.id} title={c.name} line={c.line} price={f == null ? "Fee at consultation" : inr(f)} sub={f != null && c.opts.length > 1 ? "from" : undefined}
                    action={<button type="button" onClick={() => { setOpt(0); setPanel({ kind: "clin", c }); }} className="btn-secondary min-h-11 px-5 py-2.5 font-14">View options</button>} />); })}
              </Group>
            ))}
          </div>
        </Wrap>
      </section>

      {/* Membership */}
      <section data-pane id="p-membership" role="tabpanel" aria-labelledby="t-membership" hidden={tab !== "membership"} className="pt-16 max-[600px]:pt-10">
        <Wrap>
          <h2 className={H2}>Membership.</h2>
          <p className={INTRO}>One card, one year. Half the fee on wellness sessions, and half on food.</p>
          <ul className="mt-6 flex flex-wrap gap-x-8 gap-y-2">
            {["Half the fee on wellness sessions", "Half price on food at Yoda", "As many eligible visits as you like, for a year"].map((p) => <li key={p} className="flex items-center gap-2 t-label"><Check className="h-4 w-4 text-accentink" />{p}</li>)}
          </ul>
          <div className="mt-10 grid grid-cols-3 gap-6 [perspective:1200px] max-[980px]:grid-cols-1">
            {CARDS.map((k) => (
              <div key={k.id} {...cardTilt} className="flex flex-col rounded-[28px] bg-white p-[var(--card-pad)] ring-1 ring-hair-strong">
                <PCard id={k.id} name={k.name} />
                <h3 className="mt-6 t-title">{k.name} card</h3>
                <p className="mt-1 t-secondary">{k.who} · one year</p>
                <div className="mt-auto flex items-center justify-between gap-3 pt-6 max-[380px]:flex-col max-[380px]:items-stretch">
                  <span className="t-price text-[26px]">{inr(k.price)}</span>
                  {mounted && <AddBtn type="card" id={k.id} onAdd={() => addCard(k)} />}
                </div>
              </div>
            ))}
          </div>
          <p className="mt-6 max-w-[760px] t-caption">Member prices are for the people on the card: one person, any two people, or up to four family or friends. Horizon assessments are not included. A clinician checks suitability for children on a card.</p>
        </Wrap>
      </section>

      {/* Advanced tests (Mr Yoda) */}
      <section data-pane id="p-tests" role="tabpanel" aria-labelledby="t-tests" hidden={tab !== "tests"} className="pt-16 max-[600px]:pt-10">
        <Wrap>
          <h2 className={H2}>Advanced tests.</h2>
          <p className={INTRO}>Genetic and gut tests from Mr Yoda. We collect the sample at your home in the window you choose at checkout. {RULES.results}</p>
          <p className="mt-3 t-secondary">Looking for blood tests like a CBC or lipid profile? <a href="/shop-tests" className="font-medium text-accentink underline-offset-4 hover:underline">Book them in the Mr Yoda shop</a></p>
          <Chips list={TEST_GROUPS} cur={tF} onPick={setTF} />
          <div className="mt-6">
            {TEST_GROUPS.filter((g) => tF === "all" || g.id === tF).map((g) => (
              <Group key={g.id} id={g.id} name={g.name}>
                {TESTS.filter((t) => t.g === g.id).map((t) => <Row key={t.id} target={t.id.replace(/\s+/g, "-").toLowerCase()} img={t.img} title={t.name} line={t.line} price={inr(t.price)} sub="Mr Yoda" action={mounted ? <AddBtn type="addon" id={t.id} onAdd={() => addTest(t)} /> : null} />)}
              </Group>
            ))}
          </div>
        </Wrap>
      </section>
      <div className="h-24" />

      <Panel open={!!panel} onClose={() => setPanel(null)} label={panel?.kind === "clin" ? "Treatment" : "Enquire"}
        foot={panel?.kind === "enq" ? (
          <div className="flex items-center justify-between gap-4"><span><span className="block t-price text-[22px]">{panel.t.fee ? inr(panel.t.fee) : "—"}</span><span className="t-caption">No charge now</span></span>
            <button type="button" onClick={() => addRequest({ id: "enq-" + panel.t.id, name: panel.t.name, when: "Session enquiry · we call you to choose a time" })} className="btn-primary btn-deep min-h-12">Ask for a call back</button></div>
        ) : panel?.kind === "clin" ? (
          <div className="flex items-center justify-between gap-4"><span><span className="block t-price text-[22px]">{panel.c.opts[opt].price == null ? "At consultation" : inr(panel.c.opts[opt].price!)}</span><span className="t-caption">{CLIN_GROUPS.find((g) => g.id === panel.c.g)?.name}</span></span>
            <button type="button" onClick={() => { const x = panel.c.opts[opt]; addRequest({ id: "clin-" + panel.c.id, opt: x.name, name: panel.c.name, fee: x.price, when: `${x.name}${x.price != null ? " · " + inr(x.price) : ""} · consultation request` }); }} className="btn-primary btn-deep min-h-12">Request a consultation</button></div>
        ) : undefined}>
        {panel?.kind === "enq" && (
          <div className="pt-6">
            <img src={panel.t.img} alt="" className="aspect-[16/11] w-full rounded-[20px] object-cover" />
            <h3 className="mt-6 t-title-lg">{panel.t.name}</h3>
            <p className="mt-2 t-body">{panel.t.line}</p>
            <p className="mt-2 t-label">{panel.t.fee ? `${inr(panel.t.fee)} a visit` : "Fee on enquiry"}</p>
            <h4 className="mt-7 t-title-sm">How it works</h4>
            <ul className="mt-3 grid gap-2.5 t-secondary">
              <li className="flex gap-2.5"><Check className="mt-[3px] h-4 w-4 shrink-0 text-accentink" />Your care team arranges this session with you.</li>
              <li className="flex gap-2.5"><Check className="mt-[3px] h-4 w-4 shrink-0 text-accentink" />Ask for a call back and we call you to choose a time.</li>
              <li className="flex gap-2.5"><Check className="mt-[3px] h-4 w-4 shrink-0 text-accentink" /><span>Or call us on <a href={PHONE_HREF} className="font-medium text-accentink">{PHONE}</a>.</span></li>
            </ul>
          </div>
        )}
        {panel?.kind === "clin" && (
          <div className="pt-6">
            <h3 className="t-title-lg">{panel.c.name}</h3>
            <p className="mt-2 t-body">{panel.c.line}</p>
            <div role="radiogroup" aria-label="Options" className="mt-6 grid gap-2.5">
              {panel.c.opts.map((x, i) => (
                <label key={x.name} className={cx("flex cursor-pointer items-start gap-3 rounded-[18px] border p-4 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand/40", opt === i ? "border-accentink bg-[#F6FBF7]" : "border-hair-strong hover:bg-[#F6FBF7]")}>
                  <input type="radio" name="copt" checked={opt === i} onChange={() => setOpt(i)} className="mt-1 h-[18px] w-[18px] shrink-0 accent-[#08711F]" />
                  <span className="min-w-0 flex-1"><b className="block t-label">{x.name}</b>{x.line && <span className="mt-0.5 block t-caption">{x.line}</span>}</span>
                  <span className="whitespace-nowrap font-15 font-semibold tabular-nums">{x.price == null ? "At consultation" : inr(x.price)}</span>
                </label>
              ))}
            </div>
            <h4 className="mt-7 t-title-sm">How it works</h4>
            <ul className="mt-3 grid gap-2.5 t-secondary">
              {["Request a consultation. There is no charge now.", `We call you to set a time with the ${panel.c.g === "skin" ? "dermatologist" : "clinician"}.`, "Your clinician checks the treatment suits you, then confirms the plan, fee and visits.", "Prices exclude GST."].map((t) => <li key={t} className="flex gap-2.5"><Check className="mt-[3px] h-4 w-4 shrink-0 text-accentink" />{t}</li>)}
            </ul>
          </div>
        )}
      </Panel>
    </>
  );
}
