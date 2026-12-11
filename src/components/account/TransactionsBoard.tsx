"use client";

import { useEffect, useState } from "react";
import { getOrders, type Order } from "@/lib/orders";
import { AcIcon, Sym } from "./AcIcon";


const money = (n: number, country: string) =>
  country === "India" ? `₹${Math.round(n).toLocaleString("en-IN")}` : `$${n.toFixed(2)}`;
const fmtDate = (ms: number) =>
  new Date(ms).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

const methodIcon = (m: string) => {
  const k = m.toLowerCase();
  if (k.includes("card")) return "credit_card";
  if (k.includes("upi") || k.includes("bank") || k.includes("net")) return "account_balance";
  if (k.includes("cod") || k.includes("cash")) return "payments";
  return "account_balance_wallet";
};

type Status = "Paid" | "Pending" | "Refunded" | "Failed";
const STATUS_CLS: Record<Status, string> = { Paid: "s-done", Pending: "s-pending", Refunded: "s-refund", Failed: "s-cancel" };
const STATUS_IC: Record<Status, string> = { Paid: "check_circle", Pending: "schedule", Refunded: "undo", Failed: "cancel" };

interface Txn {
  id: string;        // order id
  date: number;
  country: string;
  amount: number;
  refund: number;
  status: Status;
  txnId: string | null;
  mode: string;
  order: Order;
}

/* build a transaction view-model from an order */
function toTxn(o: Order): Txn {
  const cod = /cod|cash/i.test(o.payment.method);
  const txnId = cod ? null : `TXN${o.id.replace(/[^0-9]/g, "")}`;
  /* a cancelled order: online payments are refunded in full; COD never charged */
  if (o.status === "cancelled") {
    return cod
      ? { id: o.id, date: o.createdAt, country: o.country, amount: 0, refund: 0, status: "Failed", txnId: null, mode: o.payment.method, order: o }
      : { id: o.id, date: o.createdAt, country: o.country, amount: o.total, refund: o.total, status: "Refunded", txnId, mode: o.payment.method, order: o };
  }
  return {
    id: o.id, date: o.createdAt, country: o.country, amount: o.total, refund: 0,
    status: cod ? "Pending" : "Paid",
    txnId,
    mode: o.payment.method, order: o,
  };
}

/* demo transactions shown when the account has no real orders yet */
const now = 1751500000000;
const mkOrder = (id: string, ageDays: number, items: { name: string; unit: number; who: string }[], savings: number, method: string): Order => {
  const subtotal = items.reduce((s, it) => s + it.unit, 0);
  return {
    id, createdAt: now - ageDays * 86400000, country: "India",
    items: items.map((it, i) => ({ id: `${id}-${i}`, name: it.name, qty: 1, unit: it.unit, source: "shop", sample: "Blood", memberName: it.who })),
    subtotal, savings, fee: 0, total: subtotal,
    collection: { type: "home", label: "Home collection" },
    contact: { name: items[0].who, email: "shali@testgo.com", phone: "+91 98765 43210" },
    payment: { method },
  };
};
const DEMO_TXNS: Txn[] = [
  { ...toTxn(mkOrder("MY26-4821", 1, [{ name: "Complete Blood Count (CBC)", unit: 399, who: "Shali" }, { name: "Vitamin D & B12", unit: 719, who: "Shali" }], 200, "UPI")) },
  { ...toTxn(mkOrder("MY26-4460", 12, [{ name: "Full Thyroid Panel", unit: 799, who: "Shali" }], 200, "Card")) },
  { ...toTxn(mkOrder("MY25AAA0612", 22, [{ name: "Uric Acid -Serum", unit: 250, who: "Syed Afreen Ayesha" }], 0, "COD")) },
  (() => { const t = toTxn(mkOrder("MY26-4102", 47, [{ name: "Complete Wellness", unit: 1999, who: "Shali" }], 500, "UPI")); return { ...t, status: "Refunded" as Status, refund: 1999 }; })(),
];

export default function TransactionsBoard() {
  const [txns, setTxns] = useState<Txn[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [open, setOpen] = useState<Txn | null>(null);

  useEffect(() => {
    const saved = getOrders();
    setTxns(saved.length ? saved.map(toTxn) : DEMO_TXNS);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(null); };
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", onKey); };
  }, [open]);

  const country = txns[0]?.country ?? "India";
  const total = txns.reduce((s, t) => s + t.amount, 0);
  const refunded = txns.reduce((s, t) => s + t.refund, 0);
  const thisYear = new Date(now).getFullYear();
  const spentThisYear = txns.filter((t) => new Date(t.date).getFullYear() === thisYear).reduce((s, t) => s + t.amount, 0);

  if (hydrated && txns.length === 0) {
    return (
      <div className="empty">
        <span className="empty-ic"><Sym n="account_balance_wallet" /></span>
        <p className="empty-t">No payments yet</p>
        <p className="empty-s">Once you place your first order, every payment and transaction will be itemised here.</p>
        <a className="btn-primary" href="/shop-tests"><Sym n="shopping_bag" />Browse tests</a>
      </div>
    );
  }

  /* pre-hydration (and the prerendered HTML): header only — no flash of an
     empty table and ₹0 stats before the saved orders are read */
  if (!hydrated) {
    return (
      <div className="pg-head">
        <div>
          <h1 className="pg-title">Payments &amp; transactions</h1>
          <p className="pg-sub">A record of every payment made on your account.</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="pg-head">
        <div>
          <h1 className="pg-title">Payments &amp; transactions</h1>
          <p className="pg-sub">A record of every payment made on your account.</p>
        </div>
      </div>

      <div className="stat-row">
        <div className="stat-card"><div className="stat-k">Total paid</div><div className="stat-v num">{money(total, country)}</div></div>
        <div className="stat-card"><div className="stat-k">This year</div><div className="stat-v num">{money(spentThisYear, country)}</div></div>
        <div className="stat-card"><div className="stat-k">Transactions</div><div className="stat-v num">{txns.length}</div></div>
        <div className="stat-card"><div className="stat-k">Refunded</div><div className="stat-v num">{money(refunded, country)}</div></div>
      </div>

      <div className="txn-wrap">
        <div className="txn-scroll">
          <table className="txn-table">
            <thead>
              <tr>
                <th>Date</th>
                <th className="txn-th-right">Amount</th>
                <th className="txn-th-right">Refund</th>
                <th>Status</th>
                <th>Transaction ID</th>
                <th>Mode of payment</th>
                <th className="txn-th-right">Order details</th>
              </tr>
            </thead>
            <tbody>
              {txns.map((t) => (
                <tr key={t.id}>
                  <td>{fmtDate(t.date)}</td>
                  <td className="txn-amt num">{money(t.amount, t.country)}</td>
                  <td className="txn-amt num" style={{ color: t.refund > 0 ? "var(--brand-ink)" : "var(--muted)" }}>{t.refund > 0 ? money(t.refund, t.country) : "—"}</td>
                  <td><span className={`pill ${STATUS_CLS[t.status]}`}><Sym n={STATUS_IC[t.status]} />{t.status}</span></td>
                  <td className="txn-id">{t.txnId ?? "—"}</td>
                  <td>
                    <span className="txn-method">
                      <span className="txn-method-ic"><Sym n={methodIcon(t.mode)} /></span>
                      {t.mode}
                    </span>
                  </td>
                  <td className="txn-td-right">
                    <button className="txn-details-btn" onClick={() => setOpen(t)}>
                      <Sym n="receipt_long" />View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {open && <Receipt txn={open} onClose={() => setOpen(null)} />}
    </>
  );
}

/* ---------- narrow, monospace receipt-style details ---------- */
function Receipt({ txn, onClose }: { txn: Txn; onClose: () => void }) {
  const o = txn.order;
  const c = txn.country;
  const mrp = o.subtotal + o.savings;
  return (
    <div className="rcpt-overlay" onClick={onClose}>
      <div className="rcpt-scrim" aria-hidden="true" />
      <div className="rcpt" role="dialog" aria-modal="true" aria-label="Payment receipt" onClick={(e) => e.stopPropagation()}>
        <button className="rcpt-close" onClick={onClose} aria-label="Close">
          <AcIcon name="close" />
        </button>

        <div className="rcpt-brand">MR YODA HEALTH</div>
        <div className="rcpt-title">Payment Receipt</div>

        <hr className="rcpt-hr" />
        <div className="rcpt-row"><span className="k">Order No</span><span className="v">{o.id}</span></div>
        <div className="rcpt-row"><span className="k">Date</span><span className="v">{fmtDate(txn.date)}</span></div>

        <hr className="rcpt-hr" />
        <div className="rcpt-sec">Order Summary</div>
        {o.items.map((it) => (
          <div className="rcpt-item" key={it.id}>
            <div className="rcpt-item-name">{it.name}</div>
            <div className="rcpt-row"><span className="k">Name</span><span className="v">{it.memberName || o.contact.name}</span></div>
            <div className="rcpt-row"><span className="k">Order No</span><span className="v">{o.id}</span></div>
            <div className="rcpt-row"><span className="k">Visit ID</span><span className="v">--</span></div>
            <div className="rcpt-row"><span className="k">Price</span><span className="v">{it.complimentary ? "Complimentary" : money(it.unit, c)}</span></div>
          </div>
        ))}

        <hr className="rcpt-hr" />
        <div className="rcpt-sec">Payment Summary</div>
        <div className="rcpt-row"><span className="k">MRP</span><span className="v">{money(mrp, c)}</span></div>
        <div className="rcpt-row"><span className="k">Paid amount</span><span className="v">{money(txn.amount, c)}</span></div>
        {txn.refund > 0 && <div className="rcpt-row"><span className="k">Refund</span><span className="v">{money(txn.refund, c)}</span></div>}
        <div className="rcpt-row"><span className="k">Payment type</span><span className="v">{txn.mode}</span></div>
        <div className="rcpt-row"><span className="k">Payment status</span><span className="v rcpt-status">{txn.status.toUpperCase()}</span></div>
        <div className="rcpt-row"><span className="k">Transaction ID</span><span className="v">{txn.txnId ?? "--"}</span></div>

        <hr className="rcpt-hr" />
        <div className="rcpt-total"><span>TOTAL PAID</span><span className="num">{money(txn.amount, c)}</span></div>

        <hr className="rcpt-hr" />
        <p className="rcpt-foot">Thank you for choosing Mr Yoda Health.<br />This is a computer-generated receipt.</p>
      </div>
    </div>
  );
}
