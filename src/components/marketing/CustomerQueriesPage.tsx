"use client";

import { useId, useState, type FormEvent, type ReactNode } from "react";
import Reveal from "./Reveal";
import { Wrap, Section, Label } from "./Shared";
import { ArrowRight, Check } from "./ui";
import { useRegion } from "@/context/region.context";

/* ============================================================
   Customer queries: one quiet form, a person replies. Laid out as one screen on a laptop:
   the words and the region's channels on the left, the form on the right. Topic pills
   instead of a dropdown, underlined fields instead of boxes. Submissions are staged on the
   client for now (no backend yet), the same way the prescription upload is.
   ============================================================ */

const TOPICS = ["Booking or order", "Reports and results", "Home collection", "Membership", "Payments and refunds", "Something else"] as const;

type Channel = { kind: "phone" | "mail"; label: string; value: string; desc: string; href: string };
const CHANNELS: Record<"India" | "USA", readonly Channel[]> = {
  India: [
    { kind: "phone", label: "Phone", value: "+91 9135 353 535", desc: "7 AM to 9 PM, all days", href: "tel:+919135353535" },
    { kind: "mail", label: "Email", value: "talktome@mryoda.com", desc: "Read by a human, every day", href: "mailto:talktome@mryoda.com" },
  ],
  USA: [
    { kind: "mail", label: "Support", value: "support@mryoda.com", desc: "Testing, coverage, and results", href: "mailto:support@mryoda.com" },
    { kind: "mail", label: "Partnerships", value: "partnerships@mryoda.com", desc: "Clinics, employers, and platforms", href: "mailto:partnerships@mryoda.com" },
  ],
};

const SMALL = "t-eyebrow text-ink-2";
const INPUT = "w-full border-b border-hair-strong bg-transparent py-2.5 font-16 text-ink outline-none transition-colors placeholder:text-ink-3 focus:border-brand";

function Field({ id, label, hint, error, children }: { id: string; label: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className={SMALL}>
        {label}
        {hint && <span className="ml-1.5 font-medium normal-case tracking-normal text-ink-3">{hint}</span>}
      </label>
      {children}
      {error && <p className="mt-2 t-caption text-[#b8453b]">{error}</p>}
    </div>
  );
}

function ChannelIcon({ kind }: { kind: Channel["kind"] }) {
  return (
    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-accentink ring-1 ring-black/[.06]">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden>
        {kind === "phone" ? (
          <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" />
        ) : (
          <>
            <rect x="3" y="5" width="18" height="14" rx="3" />
            <path d="m3 8 9 6 9-6" />
          </>
        )}
      </svg>
    </span>
  );
}

type Form = { name: string; email: string; phone: string; topic: string; order: string; message: string };
const EMPTY: Form = { name: "", email: "", phone: "", topic: TOPICS[0], order: "", message: "" };

export function CustomerQueriesPage() {
  const { country } = useRegion();
  const channels = CHANNELS[country === "USA" ? "USA" : "India"];
  const uid = useId();
  const [form, setForm] = useState<Form>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof Form, string>>>({});
  const [sent, setSent] = useState<{ name: string; ref: string } | null>(null);
  const set = (key: keyof Form) => (e: { target: { value: string } }) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    setErrors((er) => (er[key] ? { ...er, [key]: undefined } : er));
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!form.name.trim()) next.name = "Please add your name.";
    if (!form.email.trim() && !form.phone.trim()) next.email = "Add an email or a mobile number so we can reply.";
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) next.email = "That email address doesn’t look right.";
    if (form.message.trim().length < 10) next.message = "Tell us a little more, so the right person can pick it up.";
    setErrors(next);
    if (Object.keys(next).length) return;
    /* staged locally until the support inbox is wired up */
    const ref = `MY-${Date.now().toString(36).toUpperCase().slice(-6)}`;
    setSent({ name: form.name.trim().split(" ")[0], ref });
    setForm(EMPTY);
  };

  return (
    <Section className="!py-[64px] max-[900px]:!py-14 max-[600px]:!py-10">
      <Wrap>
        {/* one screen on a laptop: the words and the channels on the left, the form on the right;
            phones read head, form, channels */}
        <div className="grid grid-cols-[minmax(0,.85fr)_minmax(0,1.15fr)] items-start gap-x-14 gap-y-8 max-[900px]:grid-cols-1">
          <Reveal className="col-start-1 row-start-1 pt-1 max-[900px]:col-auto max-[900px]:row-auto">
            <Label>Customer queries</Label>
            <h1 className="mt-4 max-w-[13ch] t-h1 font-48 max-[600px]:font-36">Tell us what you need. A person gets back to you.</h1>
            <p className="mt-4 max-w-[440px] t-lead">
              A booking, a report, a home collection, your membership or a payment. Write it the way you’d say it, and we’ll reply by email or phone.
            </p>
          </Reveal>

          <Reveal className="col-start-2 row-span-2 row-start-1 max-[900px]:col-auto max-[900px]:row-span-1 max-[900px]:row-auto">
            {sent ? (
              <div role="status" className="flex min-h-[440px] flex-col items-center justify-center rounded-[28px] bg-white p-10 text-center ring-1 ring-black/[.05] shadow-[0_40px_90px_-60px_rgba(10,23,18,.35)] max-[600px]:min-h-0 max-[600px]:p-7">
                <span className="grid h-16 w-16 place-items-center rounded-full bg-[linear-gradient(135deg,#35B34A,#1f8a3a)] text-white shadow-[0_18px_40px_-20px_rgba(53,179,74,.8)]">
                  <Check className="h-6 w-6" />
                </span>
                <h2 className="mt-7 t-h3">Thanks, {sent.name}. We’ve got it.</h2>
                <p className="mt-4 max-w-[440px] t-body">Keep the reference handy if you call or write about the same thing.</p>
                <span className="mt-6 inline-flex items-center gap-2.5 rounded-full bg-[#F4F7F4] px-5 py-2.5 t-label ring-1 ring-black/[.05]">
                  <span className={SMALL}>Ref</span>
                  <span className="tabular-nums">{sent.ref}</span>
                </span>
                <button type="button" onClick={() => setSent(null)} className="btn-secondary mt-9 px-6 py-3">
                  Send another query <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <form onSubmit={submit} noValidate className="rounded-[28px] bg-white p-8 ring-1 ring-black/[.05] shadow-[0_40px_90px_-60px_rgba(10,23,18,.35)] max-[600px]:p-6">
                {/* the topic, as pills */}
                <p className={SMALL}>What is it about?</p>
                <div role="radiogroup" aria-label="What is it about?" className="mt-3 flex flex-wrap gap-2">
                  {TOPICS.map((t) => {
                    const on = form.topic === t;
                    return (
                      <button
                        key={t}
                        type="button"
                        role="radio"
                        aria-checked={on}
                        onClick={() => setForm((f) => ({ ...f, topic: t }))}
                        className={`rounded-full border px-3.5 py-1.5 font-14 font-medium transition-colors ${on ? "border-accentink bg-accentink text-white" : "border-hair-strong bg-white text-ink-2 hover:border-brand/55 hover:text-ink"}`}
                      >
                        {t}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-7 grid grid-cols-2 gap-x-8 gap-y-5 max-[600px]:grid-cols-1">
                  <Field id={`${uid}-name`} label="Full name" error={errors.name}>
                    <input id={`${uid}-name`} value={form.name} onChange={set("name")} autoComplete="name" placeholder="Your name" aria-invalid={!!errors.name} className={INPUT} />
                  </Field>
                  <Field id={`${uid}-order`} label="Order or booking ID" hint="if you have one">
                    <input id={`${uid}-order`} value={form.order} onChange={set("order")} placeholder="MY-48213" className={INPUT} />
                  </Field>
                  <Field id={`${uid}-email`} label="Email" error={errors.email}>
                    <input id={`${uid}-email`} type="email" value={form.email} onChange={set("email")} autoComplete="email" placeholder="you@example.com" aria-invalid={!!errors.email} className={INPUT} />
                  </Field>
                  <Field id={`${uid}-phone`} label="Mobile number" hint="optional">
                    <input id={`${uid}-phone`} type="tel" value={form.phone} onChange={set("phone")} autoComplete="tel" placeholder={country === "USA" ? "+1" : "+91"} className={INPUT} />
                  </Field>
                  <div className="col-span-2 max-[600px]:col-span-1">
                    <Field id={`${uid}-message`} label="Your query" error={errors.message}>
                      <textarea id={`${uid}-message`} value={form.message} onChange={set("message")} rows={3} placeholder="What happened, and what would help?" aria-invalid={!!errors.message} className={`${INPUT} resize-none leading-[1.55]`} />
                    </Field>
                  </div>
                </div>

                <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
                  <p className="max-w-[320px] t-caption">We use these details only to answer this query.</p>
                  <button type="submit" className="btn-primary px-7 py-3.5 active:translate-y-px">
                    Send query <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </form>
            )}
          </Reveal>

          {/* the other ways to reach us */}
          <Reveal delay={120} className="col-start-1 row-start-2 max-[900px]:col-auto max-[900px]:row-auto">
            <div className="rounded-[28px] bg-[#F4F7F4] p-6 ring-1 ring-black/[.05]">
              <p className="t-eyebrow">Prefer to talk?</p>
              <ul className="mt-1 divide-y divide-black/[.06]">
                {channels.map((c) => (
                  <li key={c.value}>
                    <a href={c.href} className="group flex items-center gap-4 py-3.5">
                      <ChannelIcon kind={c.kind} />
                      <span className="min-w-0">
                        <span className="block truncate t-title-sm group-hover:text-accentink">{c.value}</span>
                        <span className="block t-caption">{c.desc}</span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
              <a href="/faqs" className="group mt-2 flex items-center justify-between gap-4 rounded-[18px] bg-white px-5 py-3.5 ring-1 ring-black/[.05] transition-colors hover:bg-[#fbfcfa]">
                <span>
                  <span className="block t-title-sm">Frequently asked questions</span>
                  <span className="block t-caption">Quick answers, no waiting</span>
                </span>
                <ArrowRight className="h-4 w-4 shrink-0 text-accentink transition-transform group-hover:translate-x-0.5" />
              </a>
            </div>
          </Reveal>
        </div>
      </Wrap>
    </Section>
  );
}
