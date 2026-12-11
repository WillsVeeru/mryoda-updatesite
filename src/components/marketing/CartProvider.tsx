"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { fromLounge } from "@/lib/longevity/store";
import { HORIZONS } from "@/lib/longevity/data";
import { catalogById, isVisitId, available, unitPrice, unitWas, complimentaryDnaQty, triggersComplimentary, earnsFreeMembership, isIndia, COMPLIMENTARY_DNA_ID, COMPLIMENTARY_MEMBERSHIP_ID, COMPLIMENTARY_SCREENING_ID, COMPLIMENTARY_MYHEALTH_US_ID, SCREENING_PARENTS, type CatalogItem, visitIdsOf, VISIT2_PLAN_ID } from "@/lib/catalog";
import { useRegion } from "@/context/region.context";
import { useAccount } from "@/context/account.context";
import { usePathname } from "next/navigation";
import { Check, Close } from "./ui";
import { YD_ALL_TESTS, ydPanelPriceUS } from "@/lib/yodaara/pricing";

export interface CartLine {
  id: string; // catalog id, e.g. "shop:lipid-panel"
  qty: number;
  memberId?: string; // who the test is for (account member id)
  complimentary?: true; // added by the cart itself alongside a parent line; not billable, not removable
  parentId?: string; // the line that earned it
  /* a recheck test chosen in the Premium visit 2 planner: it carries the ₹1,000 membership benefit
     (catalog visit2Benefit), not the 10% member price, and only counts while the plan marker is in the cart */
  visit2?: true;
  /* a custom Autism Decoder Panel (USA): the tests chosen in the panel builder; priced from them (lib/yodaara/pricing) */
  custom?: string[];
}

/* the catalog item as this line shows and bills it: a custom Yodaara panel gets its own name and price */
export function lineItem(line: CartLine, country: string): CatalogItem | undefined {
  const item = catalogById(line.id);
  if (!item || !line.custom?.length || line.id !== YD_PANEL_ID || isIndia(country)) return item;
  const price = `$${ydPanelPriceUS(line.custom).toLocaleString("en-US")}`;
  return { ...item, name: "Autism Decoder Panel, Custom", priceUSD: price, wasUSD: price, desc: `${line.custom.length} of ${YD_ALL_TESTS.length} tests you chose. My Health is included with the full panel only.` };
}
const YD_PANEL_ID = "yodaara:autism-decoder";

/* The cart's two rules of its own. A line the current region does not sell (a USA-only health-area
   package carried into India, say) is dropped rather than billed at the other region's figure. And
   in India every DNA Decoder kit comes with a complimentary DNA Decoder Metabolic Profile (one per
   kit, so its quantity tracks the total DNA quantity), listed right under the first DNA line and
   following that line's family member. Pure: the stored lines never hold the complimentary row; it
   is derived from them and the region on every render, so hydration, adds, removals and a region
   switch all agree by construction. Returns its input untouched when nothing changes. */
function reconcile(lines: CartLine[], country: string, member: boolean): CartLine[] {
  const kept = lines.filter((l) => {
    const c = catalogById(l.id);
    return Boolean(c && !c.complimentary && available(c, country));
  });
  /* visit 2 recheck lines keep their benefit flag only while the plan marker is in the cart */
  const base = kept.some((l) => l.visit2) && !kept.some((l) => l.id === VISIT2_PLAN_ID)
    ? kept.map((l) => (l.visit2 ? { id: l.id, qty: l.qty, ...(l.memberId ? { memberId: l.memberId } : {}) } : l))
    : kept;
  const want = complimentaryDnaQty(base, country);
  const parent = base.find((l) => {
    const c = catalogById(l.id);
    return Boolean(c && triggersComplimentary(c));
  });
  let out: CartLine[] = base;
  if (want > 0 && parent) {
    const free: CartLine = { id: COMPLIMENTARY_DNA_ID, qty: want, complimentary: true, parentId: parent.id, memberId: parent.memberId };
    const at = base.indexOf(parent) + 1;
    out = [...base.slice(0, at), free, ...base.slice(at)];
  }
  /* Yodaara: the Autism Decoder Panel or FRAT brings one free screening call, under the first of them */
  const yd = isIndia(country) ? out.find((l) => SCREENING_PARENTS.includes(l.id)) : undefined;
  if (yd) {
    const at = out.indexOf(yd) + 1;
    out = [...out.slice(0, at), { id: COMPLIMENTARY_SCREENING_ID, qty: 1, complimentary: true, parentId: yd.id, memberId: yd.memberId }, ...out.slice(at)];
  }
  /* USA: the full Autism Decoder Panel (not a custom one) brings 12 months of My Health, listed right under it */
  const ydFull = country === "USA" ? out.find((l) => l.id === "yodaara:autism-decoder" && !l.custom?.length) : undefined;
  if (ydFull) {
    const at = out.indexOf(ydFull) + 1;
    out = [...out.slice(0, at), { id: COMPLIMENTARY_MYHEALTH_US_ID, qty: 1, complimentary: true, parentId: ydFull.id, memberId: ydFull.memberId }, ...out.slice(at)];
  }
  /* the ₹9,999 rule: a free year of Initial Membership rides along as the last line (not for members) */
  if (!member && earnsFreeMembership(base, country)) out = [...(out === base ? base : out), { id: COMPLIMENTARY_MEMBERSHIP_ID, qty: 1, complimentary: true }];
  return out === base && base === kept && base.length === lines.length ? lines : out;
}
const isFreeId = (id: string) => Boolean(catalogById(id)?.complimentary);

interface CartContextValue {
  items: CartLine[];
  /** add by catalog id (string). Legacy numeric/undefined calls only pulse the badge.
      `quiet` adds without opening the drawer (inline add/remove toggles); `silent` also skips the
      confirmation, for a button that goes straight on to the cart page. */
  add: (id?: string | number, qty?: number, opts?: { quiet?: boolean; silent?: boolean; custom?: string[] | null }) => void;
  remove: (id: string) => void;
  setQty: (id: string, qty: number) => void;
  assign: (id: string, memberId?: string) => void;
  clear: () => void;
  /** the Premium visit 2 planner's booking: replaces any earlier visit 2 lines with the plan marker,
      the chosen recheck tests (flagged visit2) and the other tests added in the planner */
  bookVisit2: (recheckIds: readonly string[], extraIds: readonly string[]) => void;
  count: number;
  bump: number;
  subtotal: (country: string) => number;
  savings: (country: string) => number;
  lines: () => { line: CartLine; item: CatalogItem }[];
  drawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  hydrated: boolean;
}

const CartCtx = createContext<CartContextValue | null>(null);
const KEY = "mryoda_cart_v1";

export function CartProvider({ children }: { children: ReactNode }) {
  const { country } = useRegion();
  const pathname = usePathname();
  const storageKey = country === "USA" ? `${KEY}_USA` : KEY;
  const { user } = useAccount();
  const member = Boolean(user?.member);
  /* what the customer chose; `items` adds the complimentary lines the region earns */
  const [chosen, setChosen] = useState<CartLine[]>([]);
  const items = useMemo(() => reconcile(chosen, country, member), [chosen, country, member]);
  /* a quiet add (the inline buttons in search results and on the shop cards) does not open
     the drawer, so it says so with a short confirmation instead; `withFree` notes that the
     add also brought the complimentary Metabolic Profile along */
  const [notice, setNotice] = useState<{ id: string; key: number; withFree?: boolean } | null>(null);
  const noticeSeq = useRef(0);
  const [bump, setBump] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const loadedCart = useRef(false);

  useEffect(() => {
    if (loadedCart.current) return;
    loadedCart.current = true;
    try {
      const raw = window.localStorage.getItem(storageKey);
      // a persisted complimentary row is dropped here and re-derived, so a stale cart self-heals
      if (raw)
        setChosen(
          (JSON.parse(raw) as CartLine[])
            /* a Horizon left in the cart from the 23 Nov lounge booking moves to the Yoda Longevity visit (9 Dec 2026) */
            .filter((l) => !fromLounge(l.id, HORIZONS))
            .filter((l) => catalogById(l.id) && !isFreeId(l.id))
            // only id / qty / member survive storage: a tampered `complimentary` flag must not make a paid line free
            .map(({ id, qty, memberId, visit2, custom }) => {
              const picked = Array.isArray(custom) ? custom.filter((n) => YD_ALL_TESTS.includes(n)) : [];
              return { id, qty: catalogById(id)?.included || visit2 ? 1 : qty, ...(memberId ? { memberId } : {}), ...(visit2 ? { visit2: true as const } : {}), ...(picked.length ? { custom: picked } : {}) };
            }),
        );
    } catch {
      /* ignore malformed cart */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    /* a link can put items in the cart: ?add=<catalog id>[,<id>] (MyHealth's "Book visit 2" lands on
       /checkout/?add=membership:premium-visit-2). Known, addable ids only; an item already in the cart is
       not doubled. The parameter then leaves the address, so a reload or Back does not add it again. */
    try {
      const url = new URL(window.location.href);
      const all = url.searchParams.getAll("add").flatMap((v) => v.split(",")).map((v) => v.trim()).filter(Boolean);
      /* old lounge links (?add=lounge:horizon-men) book through the Yoda Longevity checkout now (9 Dec 2026) */
      const ids = all.filter((id) => !fromLounge(id, HORIZONS));
      if (ids.length < all.length && !ids.length) { window.location.replace("/longevity/checkout/"); return; }
      if (ids.length) {
        const ok = ids.filter((id) => {
          const c = catalogById(id);
          return Boolean(c && !c.complimentary && available(c, country));
        });
        if (ok.length) setChosen((prev) => {
          /* a visit-2 link replaces any other visit-2 form already in the cart */
          const v2 = visitIdsOf(2);
          const base = ok.some((id) => v2.includes(id)) ? prev.filter((l) => !v2.includes(l.id) || ok.includes(l.id)) : prev;
          return [...base, ...ok.filter((id, i) => ok.indexOf(id) === i && !base.some((l) => l.id === id)).map((id) => ({ id, qty: 1 }))];
        });
        url.searchParams.delete("add");
        window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
      }
    } catch {
      /* no URL API: ignore */
    }
  }, [pathname, country]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(items));
    } catch {
      /* storage unavailable: ignore */
    }
  }, [items, hydrated, storageKey]);

  const add = useCallback((id?: string | number, qty = 1, opts?: { quiet?: boolean; silent?: boolean; custom?: string[] | null }) => {
    const item = typeof id === "string" ? catalogById(id) : undefined;
    if (typeof id !== "string" || !item || item.complimentary || !available(item, country)) {
      setBump((b) => b + 1); // legacy add(1), unknown id or the complimentary item itself: keep the pulse, no phantom line
      return;
    }
    /* the Yodaara panel builder (USA): its choice replaces the panel line; null books the full panel */
    if (opts && opts.custom !== undefined) {
      const picked = opts.custom?.filter((n) => YD_ALL_TESTS.includes(n)) ?? [];
      const full = !picked.length || picked.length === YD_ALL_TESTS.length;
      setChosen((prev) => {
        const line: CartLine = { ...(prev.find((l) => l.id === id) ?? { id }), qty: 1 };
        if (full) delete line.custom;
        else line.custom = picked;
        return prev.some((l) => l.id === id) ? prev.map((l) => (l.id === id ? line : l)) : [...prev, line];
      });
      setBump((b) => b + 1);
      if (!opts.silent) setDrawerOpen(true);
      return;
    }
    setChosen((prev) => {
      const found = prev.find((l) => l.id === id);
      /* an included visit is one booking: adding it again leaves it at one, and India's two visit-2 forms
         (risk tests / Yoda Suraksha) replace each other */
      if (item.included) return found ? prev : [...prev.filter((l) => !(visitIdsOf(2).includes(id) && visitIdsOf(2).includes(l.id))), { id, qty: 1 }];
      return found ? prev.map((l) => (l.id === id ? { ...l, qty: l.qty + qty } : l)) : [...prev, { id, qty }];
    });
    setBump((b) => b + 1);
    if (opts?.silent) return;
    if (opts?.quiet) {
      noticeSeq.current += 1;
      setNotice({ id, key: noticeSeq.current, withFree: complimentaryDnaQty([{ id, qty }], country) > 0 });
    } else {
      setDrawerOpen(true);
    }
  }, [country]);

  /* the complimentary line cannot be removed, resized or reassigned on its own: it follows its parent */
  const remove = useCallback((id: string) => setChosen((prev) => (isFreeId(id) ? prev : prev.filter((l) => l.id !== id))), []);
  const setQty = useCallback(
    (id: string, qty: number) =>
      setChosen((prev) => (isFreeId(id) ? prev : qty <= 0 ? prev.filter((l) => l.id !== id) : prev.map((l) => (l.id === id ? { ...l, qty: catalogById(id)?.included ? 1 : qty } : l)))),
    [],
  );
  const assign = useCallback(
    (id: string, memberId?: string) => setChosen((prev) => (isFreeId(id) ? prev : prev.map((l) => (l.id === id ? { ...l, memberId } : l)))),
    [],
  );
  const clear = useCallback(() => setChosen([]), []);
  const bookVisit2 = useCallback((recheckIds: readonly string[], extraIds: readonly string[]) => {
    if (country !== "India") return;
    const v2 = visitIdsOf(2);
    setChosen((prev) => {
      const base = prev.filter((l) => !v2.includes(l.id) && !l.visit2 && !recheckIds.includes(l.id));
      const extras = extraIds.filter((id) => !base.some((l) => l.id === id) && !recheckIds.includes(id)).map((id) => ({ id, qty: 1 }));
      return [{ id: VISIT2_PLAN_ID, qty: 1 }, ...recheckIds.map((id) => ({ id, qty: 1, visit2: true as const })), ...base, ...extras];
    });
  }, [country]);

  useEffect(() => {
    if (!notice) return;
    const t = window.setTimeout(() => setNotice(null), 3600);
    return () => window.clearTimeout(t);
  }, [notice]);
  const noticeName = notice ? catalogById(notice.id)?.name : undefined;

  const count = useMemo(() => items.reduce((n, l) => n + l.qty, 0), [items]);

  const lines = useCallback(
    () => items.map((line) => { const item = lineItem(line, country)!; return {line,item: country === "USA" && item && isVisitId(item.id) ? {...item,name:item.name.replace("Premium","Biomarker Membership"),desc:"Included in your membership · full 164-biomarker panel at each visit"} : item}; }).filter((x) => x.item),
    [items, country],
  );
  const subtotal = useCallback(
    (country: string) =>
      items.reduce((sum, l) => {
        const c = lineItem(l, country);
        return c ? sum + unitPrice(c, country) * l.qty : sum;
      }, 0),
    [items, country],
  );
  const savings = useCallback(
    (country: string) =>
      items.reduce((sum, l) => {
        const c = lineItem(l, country);
        return c ? sum + Math.max(0, (unitWas(c, country) - unitPrice(c, country)) * l.qty) : sum;
      }, 0),
    [items, country],
  );

  const value: CartContextValue = {
    items,
    add,
    remove,
    setQty,
    bookVisit2,
    assign,
    clear,
    count,
    bump,
    subtotal,
    savings,
    lines,
    drawerOpen,
    openDrawer: useCallback(() => setDrawerOpen(true), []),
    closeDrawer: useCallback(() => setDrawerOpen(false), []),
    hydrated,
  };
  return (
    <CartCtx.Provider value={value}>
      {children}
      {/* "added to cart" confirmation: sits above every overlay, clears itself, and offers the cart */}
      <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-[120] flex justify-center px-4 max-[600px]:bottom-[92px]">
        {notice && noticeName && (
          <div
            key={notice.key}
            className="pointer-events-auto flex w-[min(94vw,460px)] items-center gap-3 rounded-full bg-white py-2.5 pl-3 pr-2.5 ring-1 ring-black/[.06] shadow-[0_26px_60px_-24px_rgba(10,23,18,.5)] [animation:riseIn_.28s_cubic-bezier(.22,.7,.3,1)] max-[600px]:gap-2 max-[600px]:pr-2"
          >
            <span aria-hidden className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand text-white">
              <Check className="h-4 w-4" />
            </span>
            <p className="min-w-0 flex-1 font-14 font-semibold text-ink">
              <span className="block truncate">
                {noticeName} <span className="font-medium text-muted">added to cart</span>
              </span>
              {notice.withFree && <span className="mt-0.5 block font-12 font-medium leading-snug text-accentink">DNA Decoder Metabolic Profile included free</span>}
            </p>
            <button
              type="button"
              onClick={() => {
                setNotice(null);
                setDrawerOpen(true);
              }}
              className="shrink-0 rounded-full bg-[#eef3ee] px-4 py-2 font-13 font-semibold text-accentink transition-colors hover:bg-[#e2ebe3] max-[600px]:px-3"
            >
              View cart
            </button>
            <button
              type="button"
              onClick={() => setNotice(null)}
              aria-label="Dismiss"
              className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-[#ecf7ee]"
            >
              <Close className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </CartCtx.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartCtx);
  if (!ctx) throw new Error("useCart must be used within a CartProvider");
  return ctx;
}
