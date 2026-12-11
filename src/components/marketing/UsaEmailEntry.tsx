"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAccount } from "@/context/account.context";
import { authReturnFromLocation } from "@/lib/auth-return";
import { normalizeMembershipPlanId, stageMembershipPurchase } from "@/lib/membership";
import { beginNavigation } from "@/lib/route-loader-boot";
import { ArrowRight } from "./ui";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const US_STATES = ["Alabama", "Alaska", "Arizona", "Arkansas", "California", "Colorado", "Connecticut", "Delaware", "District of Columbia", "Florida", "Georgia", "Hawaii", "Idaho", "Illinois", "Indiana", "Iowa", "Kansas", "Kentucky", "Louisiana", "Maine", "Maryland", "Massachusetts", "Michigan", "Minnesota", "Mississippi", "Missouri", "Montana", "Nebraska", "Nevada", "New Hampshire", "New Jersey", "New Mexico", "New York", "North Carolina", "North Dakota", "Ohio", "Oklahoma", "Oregon", "Pennsylvania", "Rhode Island", "South Carolina", "South Dakota", "Tennessee", "Texas", "Utah", "Vermont", "Virginia", "Washington", "West Virginia", "Wisconsin", "Wyoming"] as const;
type Provider = "google" | "apple";
/* Demo: the provider's own sheet is skipped and this sample account comes back; the backend swaps in Google / Apple OAuth */
const SAMPLE: Record<Provider, { email: string; first: string; last: string }> = {
  google: { email: "alex.morgan@gmail.com", first: "Alex", last: "Morgan" },
  apple: { email: "alex.morgan@icloud.com", first: "Alex", last: "Morgan" },
};
const ageOn = (dob: string) => Math.floor((Date.now() - Date.parse(dob)) / 31557600000);

/* USA sign-in and sign-up by email, not phone (call of 6 Nov 2026, Charan: "registration by mail, everyone
   here uses email"): an email and a 6-digit code sent to it first (user, 6 Nov: "email OTP is priority";
   chosen over a password), Google / Apple below it. Sign-up asks what Function Health asks (user, 6 Nov): legal name as on the ID shown at
   the lab visit, phone, date of birth, biological sex, the state the member tests in, and two agreements.
   The code check is the demo one India's phone login uses (any 6 digits) until the backend sends codes. */
export function UsaEmailEntry({ signup = false, dark = false }: { signup?: boolean; dark?: boolean }) {
  const router = useRouter();
  const { signIn } = useAccount();
  const [email, setEmail] = useState("");
  const [first, setFirst] = useState("");
  const [last, setLast] = useState("");
  const [phone, setPhone] = useState("");
  const [texts, setTexts] = useState(false);
  const [dob, setDob] = useState("");
  const [sex, setSex] = useState<"Female" | "Male" | "">("");
  const [usState, setUsState] = useState("");
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [agreeMedical, setAgreeMedical] = useState(false);
  const [via, setVia] = useState<Provider | null>(null);
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  const field = `mt-2 w-full rounded-[14px] border px-4 py-3.5 font-15 outline-none transition-colors ${dark ? "border-white/15 bg-white/[.06] text-white placeholder:text-white/50 focus:border-brand-bright [color-scheme:dark]" : "border-hair-strong bg-white text-ink placeholder:text-ink-3 focus:border-brand"}`;
  const label = `block font-14 font-medium ${dark ? "text-white" : "text-ink"}`;
  const muted = dark ? "text-white/80" : "";
  const link = `font-semibold hover:underline ${dark ? "text-white" : "text-accentink"}`;
  const errText = `mt-3 t-caption ${dark ? "text-[#ff9c8a]" : "text-attention"}`;
  const tick = `mt-0.5 h-[18px] w-[18px] shrink-0 accent-[#15692F]`;
  const clear = () => setError("");

  /* back to where the visitor was going, with the plan they picked still staged */
  const finish = (account: { email: string }) => {
    // Signing in verifies the account; membership is activated only after checkout.
    signIn(signup
      ? { ...account, name: `${first.trim()} ${last.trim()}`, phone: `+1 ${phone}`, dob, sex: sex || undefined, testingState: usState }
      : { ...account });
    const next = authReturnFromLocation();
    const plan = normalizeMembershipPlanId(new URL(next, window.location.origin).searchParams.get("plan"));
    if (plan) stageMembershipPurchase(plan);
    beginNavigation();
    router.replace(next);
  };
  /* the sign-up form's checks, in the order the fields read */
  const signupError = () => {
    if (!first.trim() || !last.trim()) return "Enter your first and last name as they appear on your ID.";
    if (phone.length !== 10) return "Enter a 10-digit US phone number.";
    if (!dob) return "Enter your date of birth.";
    if (ageOn(dob) < 18) return "You must be 18 or older to join.";
    if (!sex) return "Choose your biological sex.";
    if (!usState) return "Choose the state you will test in.";
    if (!agreeTerms || !agreeMedical) return "Tick both agreements to continue.";
    return "";
  };
  const send = (e: React.FormEvent) => {
    e.preventDefault();
    if (!via && !EMAIL.test(email.trim())) return setError("Enter a valid email address.");
    if (signup) { const msg = signupError(); if (msg) return setError(msg); }
    clear();
    if (via) return finish({ email }); // the provider already verified the email
    setSent(true);
  };
  const verify = (e: React.FormEvent) => {
    e.preventDefault();
    if (code.length < 6) return setError("Enter the 6-digit code we emailed you.");
    finish({ email: email.trim() });
  };
  /* one-tap sign-in, as most US sites offer (user, 6 Nov 2026). On sign-up the provider fills the email and
     name, and the visitor finishes the rest of the form */
  const social = (provider: Provider) => {
    const a = SAMPLE[provider];
    if (!signup) return finish({ email: a.email });
    setVia(provider); setEmail(a.email); setFirst(a.first); setLast(a.last); clear();
  };
  const socialBtn = `flex h-[52px] w-full items-center justify-center gap-3 rounded-[14px] border font-15 font-medium transition-colors active:translate-y-px ${dark ? "border-white/20 bg-white text-ink hover:bg-white/90" : "border-hair-strong bg-white text-ink hover:border-ink-3"}`;
  const sexBtn = (on: boolean) => `h-[50px] flex-1 rounded-[14px] border font-15 transition-colors ${on ? (dark ? "border-brand-bright bg-white/[.12] text-white" : "border-brand bg-[#ecf7ee] text-ink") : (dark ? "border-white/15 bg-white/[.06] text-white/85" : "border-hair-strong bg-white text-ink")}`;

  if (!sent) {
    return (
      <form onSubmit={send} className="mt-9" noValidate>
        {via ? (
          <p className={`rounded-[14px] px-4 py-3.5 t-secondary ${dark ? "bg-white/[.08] text-white/90" : "bg-[#ecf7ee]"}`}>
            Signed in with {via === "google" ? "Google" : "Apple"} as <b className={`font-semibold ${dark ? "text-white" : "text-ink"}`}>{email}</b>. Finish your details below.{" "}
            <button type="button" onClick={() => { setVia(null); setEmail(""); setFirst(""); setLast(""); clear(); }} className={link}>Use email instead</button>
          </p>
        ) : (
          <label className={label}>
            Email address
            <input type="email" autoComplete="email" inputMode="email" value={email} onChange={(e) => { setEmail(e.target.value); clear(); }} placeholder="you@example.com" className={field} />
          </label>
        )}

        {signup && (
          <div className="mt-6 grid gap-5">
            <div>
              <p className={label}>Legal name</p>
              <p className={`mt-1 t-caption ${muted}`}>Must match the ID you show at each lab visit.</p>
              <div className="grid grid-cols-2 gap-3 max-[420px]:grid-cols-1">
                <input aria-label="First name" value={first} onChange={(e) => { setFirst(e.target.value); clear(); }} autoComplete="given-name" placeholder="First name" className={field} />
                <input aria-label="Last name" value={last} onChange={(e) => { setLast(e.target.value); clear(); }} autoComplete="family-name" placeholder="Last name" className={field} />
              </div>
            </div>
            <div>
              <label className={label}>
                Phone number
                <span className={`mt-2 flex items-center gap-3 rounded-[14px] border px-4 transition-colors ${dark ? "border-white/15 bg-white/[.06] focus-within:border-brand-bright" : "border-hair-strong bg-white focus-within:border-brand"}`}>
                  <span className={`font-15 ${dark ? "text-white/80" : "text-ink-2"}`}>+1</span>
                  <span className={`h-5 w-px ${dark ? "bg-white/20" : "bg-hair-strong"}`} />
                  <input type="tel" inputMode="tel" autoComplete="tel-national" value={phone.replace(/^(\d{3})(\d{0,3})(\d{0,4}).*/, (_, a, b, c) => [a, b, c].filter(Boolean).join(" "))} onChange={(e) => { setPhone(e.target.value.replace(/\D/g, "").slice(0, 10)); clear(); }} placeholder="555 123 4567" className={`w-full bg-transparent py-3.5 font-15 outline-none ${dark ? "text-white placeholder:text-white/50" : "text-ink placeholder:text-ink-3"}`} />
                </span>
              </label>
              <label className={`mt-3 flex items-start gap-3 t-caption ${muted}`}>
                <input type="checkbox" checked={texts} onChange={(e) => setTexts(e.target.checked)} className={tick} />
                Text me visit reminders and updates. Reply STOP to cancel. Message and data rates may apply.
              </label>
            </div>
            <label className={label}>
              Date of birth
              <input type="date" value={dob} max={new Date().toISOString().slice(0, 10)} onChange={(e) => { setDob(e.target.value); clear(); }} autoComplete="bday" className={field} />
            </label>
            <div>
              <p className={label}>Biological sex</p>
              <p className={`mt-1 t-caption ${muted}`}>Some biomarkers are read differently for women and men.</p>
              <div className="mt-2 flex gap-3" role="radiogroup" aria-label="Biological sex">
                {(["Female", "Male"] as const).map((v) => (
                  <button key={v} type="button" role="radio" aria-checked={sex === v} onClick={() => { setSex(v); clear(); }} className={sexBtn(sex === v)}>{v}</button>
                ))}
              </div>
            </div>
            <label className={label}>
              Where will you be testing?
              <select value={usState} onChange={(e) => { setUsState(e.target.value); clear(); }} className={`${field} appearance-none`}>
                <option value="">Select a state</option>
                {US_STATES.map((st) => <option key={st} value={st}>{st}</option>)}
              </select>
            </label>
            <div className="grid gap-3">
              <label className={`flex items-start gap-3 t-caption ${muted}`}>
                <input type="checkbox" checked={agreeTerms} onChange={(e) => { setAgreeTerms(e.target.checked); clear(); }} className={tick} />
                <span>I agree to Mr Yoda&rsquo;s <a href="/legal/privacy-policy" className={link}>Privacy Policy</a>, <a href="/legal/terms-and-conditions" className={link}>Terms of Service</a> and Request for Lab Results.</span>
              </label>
              <label className={`flex items-start gap-3 t-caption ${muted}`}>
                <input type="checkbox" checked={agreeMedical} onChange={(e) => { setAgreeMedical(e.target.checked); clear(); }} className={tick} />
                I agree to Mr Yoda&rsquo;s Authorization for Use of Medical Information.
              </label>
            </div>
          </div>
        )}

        {error && <p className={errText} aria-live="polite">{error}</p>}
        <button type="submit" className="btn-primary mt-6 w-full rounded-[14px] py-4 font-16 active:translate-y-px">{via ? "Create account" : "Email me a code"}</button>
        {!via && <p className={`mt-3 t-caption ${muted}`}>We will email a one-time code. No password needed.</p>}
        {/* email code first (user, 6 Nov 2026: "email OTP is priority"); Google and Apple are the alternative below it */}
        {!via && (
          <>
            <div className={`my-6 flex items-center gap-4 t-caption ${muted}`} aria-hidden>
              <span className={`h-px flex-1 ${dark ? "bg-white/20" : "bg-hair-strong"}`} />or<span className={`h-px flex-1 ${dark ? "bg-white/20" : "bg-hair-strong"}`} />
            </div>
            <div className="grid gap-3">
              <button type="button" onClick={() => social("google")} className={socialBtn}><GoogleMark className="h-5 w-5" />Continue with Google</button>
              <button type="button" onClick={() => social("apple")} className={socialBtn}><AppleMark className="h-5 w-5" />Continue with Apple</button>
            </div>
          </>
        )}
      </form>
    );
  }
  return (
    <form onSubmit={verify} className="mt-9" noValidate>
      <p className={`t-secondary ${muted}`}>
        Enter the 6-digit code sent to <b className={`font-semibold ${dark ? "text-white" : "text-ink"}`}>{email.trim()}</b>.{" "}
        <button type="button" onClick={() => { setSent(false); setCode(""); clear(); }} className={link}>Change</button>
      </p>
      <input
        value={code}
        onChange={(e) => { setCode(e.target.value.replace(/\D/g, "").slice(0, 6)); clear(); }}
        inputMode="numeric"
        autoComplete="one-time-code"
        autoFocus
        aria-label="One-time code"
        placeholder="••••••"
        className={`mt-4 w-full rounded-[14px] border py-4 text-center text-[26px] font-semibold tracking-[.5em] outline-none transition-colors placeholder:tracking-[.4em] ${dark ? "border-white/15 bg-white/[.06] text-white placeholder:text-white/40 focus:border-brand-bright" : "border-hair-strong bg-white text-ink placeholder:text-ink-3 focus:border-brand"}`}
      />
      {error && <p className={errText} aria-live="polite">{error}</p>}
      <button type="submit" className="btn-primary mt-5 w-full gap-1.5 rounded-[14px] py-4 font-16 active:translate-y-px">
        {signup ? "Create account" : "Log in"} <ArrowRight className="h-4 w-4" />
      </button>
      <p className={`mt-3 t-caption ${muted}`}>
        Didn&rsquo;t get it? <button type="button" className={link}>Resend</button>
        <span className={dark ? "text-white/60" : "text-ink-3"}> · use any 6 digits (demo)</span>
      </p>
    </form>
  );
}

/* the providers' own marks, as their sign-in button guidelines ask */
function GoogleMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className}>
      <path fill="#4285F4" d="M23.52 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.58-5.17 3.58-8.81z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.94-2.9l-3.88-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.28v3.1A12 12 0 0 0 12 24z" />
      <path fill="#FBBC05" d="M5.29 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.28a12 12 0 0 0 0 10.8l4.01-3.1z" />
      <path fill="#EA4335" d="M12 4.75c1.76 0 3.34.6 4.59 1.8l3.44-3.44A11.94 11.94 0 0 0 12 0 12 12 0 0 0 1.28 6.6l4.01 3.1C6.23 6.86 8.88 4.75 12 4.75z" />
    </svg>
  );
}
function AppleMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className} fill="currentColor">
      <path d="M16.37 12.73c-.03-2.6 2.12-3.85 2.22-3.91a4.78 4.78 0 0 0-3.76-2.03c-1.6-.16-3.13.94-3.94.94-.82 0-2.07-.92-3.4-.9a5.03 5.03 0 0 0-4.25 2.58c-1.82 3.15-.47 7.8 1.3 10.36.87 1.25 1.9 2.65 3.25 2.6 1.31-.05 1.8-.84 3.38-.84 1.57 0 2.02.84 3.4.81 1.4-.02 2.29-1.27 3.14-2.53a11.1 11.1 0 0 0 1.43-2.93 4.5 4.5 0 0 1-2.77-4.15zM13.78 5.1A4.5 4.5 0 0 0 14.84 1.8a4.6 4.6 0 0 0-2.98 1.54 4.3 4.3 0 0 0-1.09 3.18 3.8 3.8 0 0 0 3.01-1.42z" />
    </svg>
  );
}
