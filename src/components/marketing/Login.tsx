"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useRegion } from "@/context/region.context";
import { useAccount } from "@/context/account.context";
import { Logo } from "./Chrome";
import { ArrowRight } from "./ui";
import { CountryCodeSelect } from "./CountryCodeSelect";
import { MEMBERSHIP_CHECKOUT_PATH, normalizeMembershipPlanId, stageMembershipPurchase, type MembershipPlanId } from "@/lib/membership";
import { beginNavigation } from "@/lib/route-loader-boot";

import { UsaEmailEntry } from "./UsaEmailEntry";
import { authPageHref } from "@/lib/auth-return";

const onlyDigits = (s: string) => s.replace(/[^0-9]/g, "");

/* Only allow explicit in-app return destinations. This keeps the phone-login
   handoff useful without turning `next` into an open redirect. Returns the plan
   alongside the href so the sign-in can stage it before the checkout opens. */
const HOME_TARGET = { href: "/", plan: null } as const;
const nextTarget = (): { href: string; plan: MembershipPlanId | null } => {
  if (typeof window === "undefined") return HOME_TARGET;
  const next = new URLSearchParams(window.location.search).get("next");
  if (!next || next.startsWith("//")) return HOME_TARGET;
  try {
    const target = new URL(next, window.location.origin);
    const onlyPlanParam = Array.from(target.searchParams.keys()).every((key) => key === "plan");
    if (target.origin !== window.location.origin || target.pathname !== MEMBERSHIP_CHECKOUT_PATH || target.hash || !onlyPlanParam) {
      return HOME_TARGET;
    }
    /* legacy ids (the club's old "annual") are forwarded as today's plan id; an id we do not
       recognise (the retired "family", anything stale) is dropped from the URL instead of sending
       the visitor home, and the checkout opens on its Initial Membership fallback. An id the
       visitor's region does not sell is still forwarded: the checkout resolves it the same way. */
    const planId = normalizeMembershipPlanId(target.searchParams.get("plan"));
    return planId ? { href: `${target.pathname}?plan=${planId}`, plan: planId } : { href: target.pathname, plan: null };
  } catch {
    /* Invalid return targets fall back to home. */
  }
  return HOME_TARGET;
};

const SLIDES: readonly { src: string; mobile: string; pos: string; title: string; sub: string }[] = [
  {
    src: "/character/mryoda-login-active-portrait.jpg",
    mobile: "/character/mryoda-active-wellness.jpg",
    pos: "object-center",
    title: "Lab testing on your terms, results you can actually understand.",
    sub: "Physician-reviewed · home or lab collection · your data stays private.",
  },
  {
    src: "/character/mryoda-login-collection-portrait.jpg",
    mobile: "/character/mryoda-home-collection.jpg",
    pos: "object-center",
    title: "Book in minutes, get sampled at home.",
    sub: "Pick a time · a phlebotomist comes to you · skip the clinic queue.",
  },
  {
    src: "/character/mryoda-login-family-portrait.jpg",
    mobile: "/character/mryoda-family-guidance.jpg",
    pos: "object-center",
    title: "Health you can share with the people you love.",
    sub: "Add family members · follow every trend · stay in range together.",
  },
];

/* Auto-rotating crossfade hero. On desktop it fills the right column with a
   caption + dots; on mobile it becomes the short top hero the form curves over. */
function HeroSlider() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((n) => (n + 1) % SLIDES.length), 5500);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="p-3 max-[900px]:order-first max-[900px]:p-0">
      <div className="relative h-full min-h-[calc(100svh-24px)] w-full overflow-hidden rounded-[24px] bg-emerald max-[900px]:h-[42vh] max-[900px]:min-h-[300px] max-[900px]:rounded-none">
        {SLIDES.map((s, idx) => (
          <picture key={s.src}>
            <source media="(max-width: 900px)" srcSet={s.mobile} />
            <img
              src={s.src}
              alt=""
              aria-hidden={idx !== i}
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-[1100ms] ease-out ${s.pos} ${idx === i ? "opacity-100" : "opacity-0"}`}
            />
          </picture>
        ))}

        {/* logo overlay on mobile (sits on the hero, like the reference) */}
        {/* full-page links on purpose, so the route loader shows like everywhere else */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/" aria-label="Mr Yoda home" className="absolute left-6 top-7 z-10 hidden max-[900px]:inline-flex">
          <Logo className="h-7 w-auto" onDark />
        </a>

        <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgba(4,12,9,.12)_0%,transparent_32%,rgba(4,12,9,.66)_100%)] max-[900px]:bg-[linear-gradient(180deg,rgba(4,12,9,.42)_0%,transparent_40%)]" />

        {/* caption (crossfades) + dots — desktop only */}
        <div className="absolute inset-x-9 bottom-9 z-10 text-white max-[900px]:hidden">
          <div className="grid">
            {SLIDES.map((s, idx) => (
              <div
                key={s.src}
                aria-hidden={idx !== i}
                className={`[grid-area:1/1] transition-opacity duration-700 ${idx === i ? "opacity-100" : "pointer-events-none opacity-0"}`}
              >
                <p className="max-w-[440px] t-h3 text-white">{s.title}</p>
                <p className="mt-2.5 t-secondary text-white/90">{s.sub}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 flex gap-2">
            {SLIDES.map((s, idx) => (
              <button
                key={s.src}
                type="button"
                onClick={() => setI(idx)}
                aria-label={`Show image ${idx + 1} of ${SLIDES.length}`}
                aria-current={idx === i}
                className={`h-1.5 rounded-full transition-all duration-300 ${idx === i ? "w-6 bg-white" : "w-1.5 bg-white/45 hover:bg-white/75"}`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function Login() {
  const router = useRouter();
  const { country } = useRegion();
  const { signIn } = useAccount();
  const code = country === "India" ? "+91" : "+1";
  const [phone, setPhone] = useState("");
  const [sent, setSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [err, setErr] = useState("");

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    if (onlyDigits(phone).length < 10) return setErr("Enter a valid 10-digit mobile number.");
    setErr("");
    setSent(true);
  };
  const verify = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length < 6) return setErr("Enter the 6-digit code we sent.");
    const next = nextTarget();
    // Logging in verifies the account; membership is activated only after checkout.
    signIn({ phone: `${code} ${phone}`, member: false });
    /* keep the plan the visitor asked for across the login round trip, so the checkout
       opens on it instead of whatever was staged before */
    if (next.plan) stageMembershipPurchase(next.plan);
    beginNavigation();
    router.replace(next.href);
  };

  return (
    <div className="grid min-h-svh grid-cols-2 bg-[#FAFAF7] max-[900px]:flex max-[900px]:flex-col">
      {/* left — form (curves up over the hero on mobile) */}
      <div className="relative z-10 flex min-h-svh flex-col px-[var(--gutter)] py-10 max-[900px]:-mt-7 max-[900px]:min-h-0 max-[900px]:rounded-t-[28px] max-[900px]:bg-[#FAFAF7] max-[900px]:px-6 max-[900px]:pb-14 max-[900px]:pt-9 max-[900px]:shadow-[0_-10px_30px_-14px_rgba(10,23,18,.18)]">
        {/* logo shown in-column on desktop; on mobile it sits on the hero image instead */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/" aria-label="Mr Yoda home" className="inline-flex max-[900px]:hidden">
          <Logo className="h-7 w-auto" />
        </a>
        <div className="flex flex-1 items-center max-[900px]:block">
          <div className="w-full max-w-[420px] py-10 max-[900px]:max-w-none max-[900px]:py-0">
            <h1 className="t-h1 font-64 max-[600px]:font-44">Welcome back</h1>
            <p className="mt-4 t-body">
              New here? <a href={authPageHref("/signup")} className="font-semibold text-accentink hover:underline">Create an account</a>
            </p>

            {country === "USA" ? <UsaEmailEntry /> : !sent ? (
              <form onSubmit={send} className="mt-9">
                <label htmlFor="phone" className="block font-14 font-medium text-ink">Mobile number</label>
                <div className="mt-2 flex items-center gap-3 rounded-[14px] border border-hair-strong bg-white px-4 transition-colors focus-within:border-brand">
                  <CountryCodeSelect />
                  <span className="h-5 w-px bg-hair-strong" />
                  <input
                    id="phone"
                    value={phone}
                    onChange={(e) => setPhone(onlyDigits(e.target.value).slice(0, 10))}
                    inputMode="numeric"
                    autoFocus
                    placeholder="Your mobile number"
                    className="w-full bg-transparent py-3.5 font-15 tracking-[.02em] text-ink outline-none placeholder:text-ink-3"
                  />
                </div>
                {err && <p className="mt-2 t-caption text-attention">{err}</p>}
                <button type="submit" className="btn-primary mt-5 w-full rounded-[14px] py-4 font-16 active:translate-y-px">
                  Send code
                </button>
                <p className="mt-3 t-caption">We will text a one-time code. No password needed.</p>
              </form>
            ) : (
              <form onSubmit={verify} className="mt-9">
                <p className="t-secondary">
                  Enter the 6-digit code sent to <b className="font-semibold text-ink">{code} {phone}</b>.{" "}
                  <button type="button" onClick={() => { setSent(false); setOtp(""); setErr(""); }} className="font-semibold text-accentink hover:underline">Change</button>
                </p>
                <input
                  value={otp}
                  onChange={(e) => setOtp(onlyDigits(e.target.value).slice(0, 6))}
                  inputMode="numeric"
                  autoFocus
                  aria-label="One-time code"
                  placeholder="••••••"
                  className="mt-4 w-full rounded-[14px] border border-hair-strong bg-white py-4 text-center text-[26px] font-semibold tracking-[.5em] text-ink outline-none transition-colors focus:border-brand placeholder:tracking-[.4em] placeholder:text-ink-3"
                />
                {err && <p className="mt-2 t-caption text-attention">{err}</p>}
                <button type="submit" className="btn-primary mt-5 w-full gap-1.5 rounded-[14px] py-4 font-16 active:translate-y-px">
                  Log in <ArrowRight className="h-4 w-4" />
                </button>
                <p className="mt-3 t-caption">
                  Didn&rsquo;t get it? <button type="button" className="font-semibold text-accentink hover:underline">Resend</button>
                  <span className="text-ink-3"> · use any 6 digits (demo)</span>
                </p>
              </form>
            )}

            <div className="mt-10 flex gap-5 t-caption">
              <a href="/legal/privacy-policy" className="transition-colors hover:text-ink">Privacy Policy</a>
              <a href="/legal/terms-and-conditions" className="transition-colors hover:text-ink">Terms of Service</a>
            </div>
          </div>
        </div>
      </div>

      {/* right — auto-rotating image slider (top hero on mobile) */}
      <HeroSlider />
    </div>
  );
}
