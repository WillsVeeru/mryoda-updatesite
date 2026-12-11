"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import type { Order } from "@/lib/orders";
import { AcIcon } from "./AcIcon";

/* ============================================================
   Feedback on a completed order, kept to the essentials: two star ratings (the eMedic who
   collected the sample, and the whole experience), an optional line of comments, send.
   Answers live in localStorage so each order is asked about once; "Later" is remembered too.
   ============================================================ */

export interface OrderFeedbackEntry {
  emedic: number;
  overall: number;
  comments: string;
  at: number;
}
type Store = { given: Record<string, OrderFeedbackEntry>; skipped: string[] };
const KEY = "mryoda_feedback_v1";

function read(): Store {
  if (typeof window === "undefined") return { given: {}, skipped: [] };
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as Partial<Store>) : {};
    return { given: parsed.given ?? {}, skipped: parsed.skipped ?? [] };
  } catch {
    return { given: {}, skipped: [] };
  }
}
function write(store: Store) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(store));
  } catch {
    /* storage unavailable: the popup simply asks again next time */
  }
}
export const getFeedback = (orderId: string): OrderFeedbackEntry | undefined => read().given[orderId];
export const wasSkipped = (orderId: string): boolean => read().skipped.includes(orderId);
export function saveFeedback(orderId: string, entry: OrderFeedbackEntry) {
  const store = read();
  store.given[orderId] = entry;
  store.skipped = store.skipped.filter((id) => id !== orderId);
  write(store);
}
export function skipFeedback(orderId: string) {
  const store = read();
  if (!store.skipped.includes(orderId)) store.skipped.push(orderId);
  write(store);
}

const Star = () => <AcIcon name="star" />;

function Stars({ value, onChange, label }: { value: number; onChange: (n: number) => void; label: string }) {
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  return (
    <div className="fb-stars" role="radiogroup" aria-label={label} onPointerLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} of 5`}
          className={`fb-star${n <= shown ? " is-on" : ""}`}
          onPointerEnter={(e) => e.pointerType !== "touch" && setHover(n)}
          onFocus={() => setHover(n)}
          onBlur={() => setHover(0)}
          onClick={() => onChange(n)}
        >
          <Star />
        </button>
      ))}
    </div>
  );
}

export default function OrderFeedback({ order, onClose, onSaved }: { order: Order; onClose: () => void; onSaved?: (entry: OrderFeedbackEntry) => void }) {
  const [emedic, setEmedic] = useState(0);
  const [overall, setOverall] = useState(0);
  const [comments, setComments] = useState("");
  const [done, setDone] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    dialogRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  /* after the thank-you, the popup takes itself away */
  useEffect(() => {
    if (!done) return;
    const t = window.setTimeout(onClose, 1600);
    return () => window.clearTimeout(t);
  }, [done, onClose]);

  const title = order.items.length > 1 ? `${order.items[0].name} & ${order.items.length - 1} more` : order.items[0].name;
  const ready = emedic > 0 && overall > 0;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!ready) return;
    const entry: OrderFeedbackEntry = { emedic, overall, comments: comments.trim(), at: Date.now() };
    saveFeedback(order.id, entry);
    onSaved?.(entry);
    setDone(true);
  };
  const later = () => {
    skipFeedback(order.id);
    onClose();
  };

  return (
    <div className="rv-overlay fb-overlay" onClick={later}>
      <div className="rv-scrim" aria-hidden="true" />
      <div className="fb-modal" role="dialog" aria-modal="true" aria-labelledby="fb-title" tabIndex={-1} ref={dialogRef} onClick={(e) => e.stopPropagation()}>
        {done ? (
          <div className="fb-done" role="status">
            <span className="fb-done-ic" aria-hidden="true">
              <AcIcon name="check" />
            </span>
            <h2 className="fb-title" id="fb-title">Thank you</h2>
            <p className="fb-sub">Sent to the care team.</p>
          </div>
        ) : (
          <form onSubmit={submit}>
            <div className="fb-head">
              <div>
                <h2 className="fb-title" id="fb-title">How was it?</h2>
                <p className="fb-sub">{title} · {order.id}</p>
              </div>
              <button type="button" className="fb-close" onClick={later} aria-label="Close">
                <AcIcon name="close" />
              </button>
            </div>

            <div className="fb-row">
              <span className="fb-lbl">eMedic service</span>
              <Stars value={emedic} onChange={setEmedic} label="eMedic service" />
            </div>
            <div className="fb-row">
              <span className="fb-lbl">Overall experience</span>
              <Stars value={overall} onChange={setOverall} label="Overall experience" />
            </div>

            <label className="fb-comments">
              <span className="fb-lbl">Comments <span className="fb-opt">optional</span></span>
              <textarea value={comments} onChange={(e) => setComments(e.target.value)} placeholder="Anything else?" rows={2} maxLength={600} />
            </label>

            <div className="fb-actions">
              <button type="button" className="fb-later" onClick={later}>Later</button>
              <button type="submit" className="fb-send" disabled={!ready}>Send</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
