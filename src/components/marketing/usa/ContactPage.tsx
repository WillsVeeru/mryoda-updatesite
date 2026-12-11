"use client";

import { useId, useState, type FormEvent } from "react";
import Reveal from "../Reveal";
import { Wrap, Section, Label } from "../Shared";
import { ArrowRight, Pin, Check } from "../ui";
import { Head, CARD } from "./AboutPage";
import { UsDotMap, type MapPin } from "./UsDotMap";
import { projectUS } from "./us-dots";

/* ============================================================
   Contact Us (/contact, USA): the content brief section by section,
   in the About page's language. A one-viewport hero, the message
   form in a card, the four direct inboxes, the regional presence
   with headquarters and service areas on the dotted map, and the
   phone and email to close. Form submissions are staged on the
   client for now (no backend yet), like the customer queries page.
   ============================================================ */

const HIGHLIGHTS = ["Patient Support", "Quick Assistance", "Clear Answers"] as const;

/* ---------- Hero ---------- */
function Hero() {
  return (
    <section className="relative -mt-[4.75rem] flex min-h-[100svh] flex-col overflow-hidden bg-[#FAFAF7] pb-12 pt-[128px] max-[900px]:min-h-0 max-[900px]:pb-14 max-[600px]:-mt-[4.75rem] max-[600px]:pb-8 max-[600px]:pt-[104px]">
      <div aria-hidden className="pointer-events-none absolute -right-40 -top-40 h-[560px] w-[560px] rounded-full bg-brand/10 blur-[120px]" />
      <Wrap className="flex w-full flex-1 items-center">
        <div className="grid w-full grid-cols-[1.05fr_.95fr] items-center gap-16 max-[900px]:grid-cols-1 max-[900px]:gap-8 max-[600px]:gap-6">
          <Reveal>
            <Label>Contact Us</Label>
            <h1 className="mt-6 t-h1 font-64 max-[900px]:font-48 max-[600px]:font-40">We&apos;re Here To Help.</h1>
            <p className="mt-7 max-w-[560px] t-lead">
              Have a question about your account, testing process, or reports? Connect with our team and we&apos;ll assist you.
            </p>
            <div className="mt-9">
              <a href="#message" className="btn-secondary px-7 py-3.5">
                Contact Support <ArrowRight className="h-4 w-4" />
              </a>
            </div>
            <ul className="mt-9 flex flex-wrap items-center gap-x-3 gap-y-2 t-label">
              {HIGHLIGHTS.map((h, i) => (
                <li key={h} className="flex items-center gap-3">
                  {i > 0 && <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-brand" />}
                  {h}
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal variant="image" delay={120} className="max-[900px]:order-first">
            <div className="relative h-[min(68svh,640px)] overflow-hidden rounded-[32px] shadow-[0_40px_90px_-50px_rgba(13,56,43,.55)] max-[900px]:h-[40svh] max-[600px]:h-[30svh]">
              <img src="/how-step-1.jpg" alt="A woman outdoors reading on her phone" className="absolute inset-0 h-full w-full object-cover object-[60%_center]" />
            </div>
          </Reveal>
        </div>
      </Wrap>
    </section>
  );
}

/* ---------- Send Us A Message ---------- */
const REASONS = ["Testing Support", "Report Assistance", "Billing Support", "General Inquiry"] as const;
type Form = { name: string; email: string; phone: string; reason: (typeof REASONS)[number]; message: string };
const EMPTY: Form = { name: "", email: "", phone: "", reason: REASONS[0], message: "" };
const SMALL = "t-eyebrow text-ink-2";
const INPUT = "mt-2 w-full border-b border-hair-strong bg-transparent py-2.5 font-16 text-ink outline-none transition-colors placeholder:text-ink-3 focus:border-brand";

function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className={SMALL}>{label}</label>
      {children}
      {error && <p className="mt-2 t-caption text-[#b8453b]">{error}</p>}
    </div>
  );
}

function MessageForm() {
  const uid = useId();
  const [form, setForm] = useState<Form>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof Form, string>>>({});
  const [sent, setSent] = useState(false);
  const set = (key: keyof Form) => (e: { target: { value: string } }) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    setErrors((er) => (er[key] ? { ...er, [key]: undefined } : er));
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!form.name.trim()) next.name = "Please enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) next.email = "Please enter a valid email address.";
    if (!form.message.trim()) next.message = "Please enter your message.";
    setErrors(next);
    if (Object.keys(next).length) return;
    setSent(true); // staged on the client for now
  };

  if (sent) {
    return (
      <div className={`${CARD} mx-auto max-w-[820px] p-12 text-center max-[600px]:p-7`} role="status">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-brand/12 text-accentink"><Check className="h-6 w-6" /></span>
        <h3 className="mt-6 t-h3">Thank you, {form.name.trim().split(/\s+/)[0]}.</h3>
        <p className="mt-3 t-body">Our team will get back to you.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className={`${CARD} mx-auto max-w-[820px] p-10 max-[600px]:p-6`}>
      <div className="grid grid-cols-2 gap-x-8 gap-y-7 max-[600px]:grid-cols-1">
        <Field id={`${uid}-name`} label="Name" error={errors.name}>
          <input id={`${uid}-name`} value={form.name} onChange={set("name")} autoComplete="name" placeholder="Enter your name" aria-invalid={!!errors.name} className={INPUT} />
        </Field>
        <Field id={`${uid}-email`} label="Email Address" error={errors.email}>
          <input id={`${uid}-email`} type="email" value={form.email} onChange={set("email")} autoComplete="email" placeholder="Enter your email" aria-invalid={!!errors.email} className={INPUT} />
        </Field>
        <Field id={`${uid}-phone`} label="Phone Number">
          <input id={`${uid}-phone`} type="tel" value={form.phone} onChange={set("phone")} autoComplete="tel" placeholder="Enter your phone number" className={INPUT} />
        </Field>
        <div>
          <span className={SMALL} id={`${uid}-reason`}>Reason For Contact</span>
          <div role="radiogroup" aria-labelledby={`${uid}-reason`} className="mt-3 flex flex-wrap gap-2">
            {REASONS.map((r) => {
              const on = form.reason === r;
              return (
                <button
                  key={r}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => setForm((f) => ({ ...f, reason: r }))}
                  className={`rounded-full border px-4 py-2 font-14 font-medium transition-colors ${on ? "border-accentink bg-accentink text-white" : "border-hair-strong bg-white text-ink hover:border-brand"}`}
                >
                  {r}
                </button>
              );
            })}
          </div>
        </div>
        <div className="col-span-2 max-[600px]:col-span-1">
          <Field id={`${uid}-message`} label="Message" error={errors.message}>
            <textarea id={`${uid}-message`} value={form.message} onChange={set("message")} rows={4} placeholder="Enter your message" aria-invalid={!!errors.message} className={`${INPUT} resize-none leading-[1.55]`} />
          </Field>
        </div>
      </div>
      <div className="mt-9 flex justify-center">
        <button type="submit" className="btn-primary px-8 py-3.5">
          Submit Request <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </form>
  );
}

function FormSection() {
  return (
    <Section id="message">
      <Wrap>
        <Head center title="Send Us A Message" paragraphs={["Fill out the form below and our team will get back to you."]} />
        <Reveal delay={80}>
          <MessageForm />
        </Reveal>
      </Wrap>
    </Section>
  );
}

/* ---------- Get In Touch Directly ---------- */
const INBOXES = [
  { title: "Customer Support", email: "support@mryoda.com", text: "For questions related to testing, reports, and services." },
  { title: "General Enquiries", email: "info@mryoda.com", text: "For general questions and assistance." },
  { title: "Partnerships", email: "partnerships@mryoda.com", text: "For business and healthcare collaborations." },
  { title: "Press", email: "press@mryoda.com", text: "For media and interview requests." },
] as const;

function DirectSection() {
  return (
    <Section tint line>
      <Wrap>
        <Head center title="Get In Touch Directly" />
        <div className="grid grid-cols-4 gap-4 max-[900px]:grid-cols-2 max-[600px]:grid-cols-1">
          {INBOXES.map((c, i) => (
            <Reveal key={c.email} delay={i * 70} className="h-full">
              <a href={`mailto:${c.email}`} className={`${CARD} group flex h-full flex-col p-7 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_30px_70px_-45px_rgba(13,56,43,.5)]`}>
                <h3 className="t-title-sm">{c.title}</h3>
                <span className="mt-3 break-all t-label text-accentink">{c.email}</span>
                <p className="mt-2 t-secondary">{c.text}</p>
              </a>
            </Reveal>
          ))}
        </div>
      </Wrap>
    </Section>
  );
}

/* ---------- Our Presence Across The U.S. ---------- */
const SERVICE_AREAS = ["Virginia", "Alabama", "North Texas"] as const;
const at = (name: string, lat: number, lng: number, hq = false): MapPin => { const [x, y] = projectUS(lat, lng); return { name, x, y, hq }; };
const PRESENCE_PINS: readonly MapPin[] = [
  at("Virginia", 37.5, -78.8),
  at("Alabama", 32.8, -86.8),
  at("North Texas", 33.09, -96.89, true), // The Colony, headquarters
];

function PresenceSection() {
  return (
    <Section line>
      <Wrap>
        <Head
          center
          title="Our Presence Across The U.S."
          paragraphs={["Mr. Yoda currently serves communities across multiple locations, with continued expansion to improve healthcare accessibility."]}
        />
        <Reveal delay={80}>
          <div className={`${CARD} p-10 max-[900px]:p-7 max-[600px]:p-5`}>
            <div className="grid grid-cols-[.85fr_1.15fr] items-center gap-12 max-[900px]:grid-cols-1 max-[900px]:gap-8">
              <div>
                <span className={SMALL}>Headquarters</span>
                <address className="mt-3 not-italic">
                  <p className="t-title">Mr. Yoda</p>
                  <p className="mt-1 t-body">6600 Paige Rd<br />The Colony, TX 75056</p>
                </address>
                <span className={`${SMALL} mt-8 block`}>Service Areas</span>
                <ul className="mt-3 divide-y divide-hair">
                  {SERVICE_AREAS.map((name) => (
                    <li key={name} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-emerald/10 text-accentink"><Pin className="h-4 w-4" /></span>
                      <span className="t-title-sm">{name}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="max-[900px]:order-first">
                <UsDotMap pins={PRESENCE_PINS} ariaLabel="Map of the United States showing Mr. Yoda's headquarters in North Texas and its service areas" />
              </div>
            </div>
          </div>
        </Reveal>
      </Wrap>
    </Section>
  );
}

/* ---------- Contact Information ---------- */
const PhoneIcon = ({ className = "h-5 w-5" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
    <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" />
  </svg>
);
const MailIcon = ({ className = "h-5 w-5" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
    <rect x="3" y="5" width="18" height="14" rx="3" />
    <path d="m3 8 9 6 9-6" />
  </svg>
);
const CHANNELS = [
  { label: "Phone", value: "+1 (913) 435-3535", href: "tel:+19134353535", Icon: PhoneIcon },
  { label: "Email", value: "support@mryoda.com", href: "mailto:support@mryoda.com", Icon: MailIcon },
] as const;

function InfoSection() {
  return (
    // the page ends here: a shorter tail so the footer follows closely
    <Section tint line className="pb-8 max-[600px]:pb-6">
      <Wrap>
        <Head center title="Contact Information" />
        <div className="mx-auto grid max-w-[760px] grid-cols-2 gap-4 max-[600px]:grid-cols-1">
          {CHANNELS.map(({ label, value, href, Icon }, i) => (
            <Reveal key={label} delay={i * 80} className="h-full">
              <a href={href} className={`${CARD} flex h-full items-center gap-5 p-7 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_30px_70px_-45px_rgba(13,56,43,.5)]`}>
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-brand/12 text-accentink"><Icon className="h-[22px] w-[22px]" /></span>
                <span className="min-w-0">
                  <span className={`${SMALL} block`}>{label}</span>
                  <span className="mt-1.5 block break-all t-title-sm tabular-nums">{value}</span>
                </span>
              </a>
            </Reveal>
          ))}
        </div>
      </Wrap>
    </Section>
  );
}

export function ContactPage() {
  return (
    // data-canvas="soft": the page ends on the soft ground, so the footer paints and fades from it
    <div data-canvas="soft">
      <Hero />
      <FormSection />
      <DirectSection />
      <PresenceSection />
      <InfoSection />
    </div>
  );
}
