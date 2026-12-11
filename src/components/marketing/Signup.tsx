"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useRegion, type Country } from "@/context/region.context";
import { useAccount } from "@/context/account.context";
import { benefitsFor, membershipSheetFor, planFor } from "@/lib/membership";
import { ArrowRight, Check, Star } from "./ui";
import { CountryCodeSelect } from "./CountryCodeSelect";
import { beginNavigation } from "@/lib/route-loader-boot";

import { UsaEmailEntry } from "./UsaEmailEntry";
import { authPageHref, authReturnFromLocation } from "@/lib/auth-return";

const onlyDigits = (s: string) => s.replace(/[^0-9]/g, "");

/* where to go after the account exists: the membership CTAs send ?next=membership
   so the new member lands straight on the single-page membership checkout */
const nextTarget = authReturnFromLocation;

/* the two tags pinned to the card: India keeps its club wording, the USA shows the
   benefits its plan sheet lists as included with every plan */
const perkTags = (country: Country): readonly string[] =>
  country === "USA"
    ? membershipSheetFor(country).included.map((b) => b.text)
    : ["10% off · up to ₹1,000", "Free home collection"];

const inputCls =
  "w-full rounded-[14px] border border-white/15 bg-white/[.06] px-4 py-3.5 font-15 text-white outline-none transition-colors focus:border-brand-bright placeholder:text-white/35";

export function Signup() {
  const router = useRouter();
  const { country } = useRegion();
  const { signIn, user, hydrated } = useAccount();
  const code = country === "India" ? "+91" : "+1";
  /* membership copy comes from the region's plan sheet, never retyped here */
  const plan = planFor(country, country === "USA" ? "premium" : "initial");
  const perks = benefitsFor(country);
  const tags = perkTags(country);

  /* already signed in and headed for membership? skip signup entirely */
  useEffect(() => {
    if (hydrated && user && nextTarget() === "/membership") router.replace("/membership");
  }, [hydrated, user, router]);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [sent, setSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [err, setErr] = useState("");

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setErr("Enter your name.");
    if (onlyDigits(phone).length < 10) return setErr("Enter a valid 10-digit mobile number.");
    setErr("");
    setSent(true);
  };
  const create = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length < 6) return setErr("Enter the 6-digit code we sent.");
    signIn({ name: name.trim(), phone: `${code} ${phone}`, member: false });
    beginNavigation();
    router.push(nextTarget());
  };

  return (
    <div className="relative isolate -mt-[5rem] min-h-[100svh] overflow-hidden bg-[#06170f] pb-16 pt-[128px] text-white max-[600px]:-mt-[4.75rem] max-[600px]:pt-[112px]">
      {/* the same quiet stage as the My Health membership section */}
      <div aria-hidden className="absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(232,217,168,.28),transparent)]" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_82%_18%,rgba(44,167,101,.13),transparent_34%),radial-gradient(circle_at_8%_88%,rgba(232,217,168,.05),transparent_30%)]" />

      <div className="mx-auto grid min-h-[calc(100svh-208px)] max-w-[var(--page-max)] grid-cols-[1fr_.95fr] items-center gap-20 px-[var(--gutter)] max-[1000px]:grid-cols-1 max-[1000px]:gap-14 max-[600px]:px-5">
        {/* left: create the account */}
        <div className="max-w-[520px]">
          <p className="t-eyebrow text-[#e8d9a8]">Mr Yoda account</p>
          <h1 className="mt-5 t-h1 font-48 text-white max-[600px]:font-34">
            Your health, in your hands
          </h1>
          <p className="mt-4 max-w-[460px] t-body text-white/85">
            Create your account to book tests, add family members, track results over time and get a plan that actually works.
          </p>
          <div className="mt-6 flex items-center gap-3">
            <div className="flex -space-x-2.5">
              {["/character/mryoda-vitamin-d.jpg", "/character/mryoda-active-wellness.jpg", "/character/mryoda-prevention.jpg"].map((src) => (
                <img key={src} src={src} alt="" className="h-9 w-9 rounded-full object-cover ring-2 ring-[#06170f]" />
              ))}
            </div>
            <span className="inline-flex items-center gap-1.5 t-caption text-white/80">
              <span className="inline-flex">{[0, 1, 2, 3, 4].map((i) => <Star key={i} className="h-3.5 w-3.5 text-[#e8d9a8]" />)}</span>
              {country === "USA" ? "Your health, together in MyHealth" : "Trusted by lakhs of families"}
            </span>
          </div>

          {country === "USA" ? <UsaEmailEntry signup dark /> : !sent ? (
            <form onSubmit={send} className="mt-9">
              <label htmlFor="name" className="block font-14 font-medium text-white/90">Full name</label>
              <input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" className={`mt-2 ${inputCls}`} />
              <label htmlFor="ph" className="mt-4 block font-14 font-medium text-white/90">Mobile number</label>
              <div className="mt-2 flex items-center gap-3 rounded-[14px] border border-white/15 bg-white/[.06] px-4 transition-colors focus-within:border-brand-bright">
                <span className="[&_button]:!text-white/85 [&_button:hover]:!text-white [&_svg]:!text-white/45">
                  <CountryCodeSelect />
                </span>
                <span className="h-5 w-px bg-white/15" />
                <input id="ph" value={phone} onChange={(e) => setPhone(onlyDigits(e.target.value).slice(0, 10))} inputMode="numeric" placeholder="Your mobile number" className="w-full bg-transparent py-3.5 font-15 tracking-[.02em] text-white outline-none placeholder:text-white/35" />
              </div>
              {err && <p className="mt-2 t-caption text-[#ff9c8a]">{err}</p>}
              <button type="submit" className="mt-6 w-full btn-primary py-4 font-16 shadow-[0_18px_40px_-18px_rgba(44,167,101,.9)] transition-[background-color,transform] duration-200 hover:-translate-y-0.5 hover:bg-[#2a9d40] active:translate-y-0">
                Send code
              </button>
              <p className="mt-3.5 t-caption text-white/80">
                Already have an account? <a href={authPageHref("/login")} className="font-semibold text-brand-bright hover:underline">Log in</a>
              </p>
            </form>
          ) : (
            <form onSubmit={create} className="mt-9">
              <p className="t-secondary text-white/90">
                Enter the 6-digit code sent to <b className="font-semibold text-white">{code} {phone}</b>.{" "}
                <button type="button" onClick={() => { setSent(false); setOtp(""); setErr(""); }} className="font-semibold text-brand-bright hover:underline">Change</button>
              </p>
              <input value={otp} onChange={(e) => setOtp(onlyDigits(e.target.value).slice(0, 6))} inputMode="numeric" autoFocus aria-label="One-time code" placeholder="••••••" className="mt-4 w-full rounded-[14px] border border-white/15 bg-white/[.06] py-4 text-center text-[26px] font-semibold tracking-[.5em] text-white outline-none transition-colors focus:border-brand-bright placeholder:tracking-[.4em] placeholder:text-white/30" />
              {err && <p className="mt-2 t-caption text-[#ff9c8a]">{err}</p>}
              <button type="submit" className="mt-6 flex w-full items-center justify-center gap-1.5 btn-primary py-4 font-16 shadow-[0_18px_40px_-18px_rgba(44,167,101,.9)] transition-[background-color,transform] duration-200 hover:-translate-y-0.5 hover:bg-[#2a9d40] active:translate-y-0">
                Create account <ArrowRight className="h-4 w-4" />
              </button>
              <p className="mt-3.5 t-caption text-white/80">Use any 6 digits (demo).</p>
            </form>
          )}
          {country !== "USA" && <p className="mt-8 t-caption text-white/70">By continuing you agree to our Terms and Privacy Policy.</p>}
        </div>

        {/* right: the membership card, same design language as /myhealth */}
        <div className="relative mx-auto w-full max-w-[460px] max-[1000px]:pb-8">
          <div className="relative rotate-[-2deg]">
            <div className="relative aspect-[1.6] overflow-hidden rounded-[26px] bg-[linear-gradient(135deg,#175439_0%,#0a2a1c_58%,#123f29_100%)] p-7 shadow-[0_55px_110px_-45px_rgba(0,0,0,.85)] ring-1 ring-white/[.16] max-[420px]:p-5">
              <span
                aria-hidden
                className="pointer-events-none absolute inset-y-0 left-0 w-1/3 skew-x-[-18deg] animate-[hd-card-sheen_7s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-white/[.09] to-transparent motion-reduce:animate-none"
              />
              <div className="flex items-start justify-between">
                <p className="font-16 font-semibold tracking-[-.01em]">Mr Yoda</p>
                <p className="t-eyebrow text-brand-bright">My Health</p>
              </div>
              <div className="mt-7 flex items-center gap-4">
                <span aria-hidden className="grid h-9 w-12 place-items-center rounded-[8px] bg-[linear-gradient(135deg,#e8d9a8,#b99b57)]">
                  <span className="h-4 w-7 rounded-[3px] border border-black/25" />
                </span>
                <span className="t-eyebrow text-white/85">Member</span>
              </div>
              <div className="absolute inset-x-7 bottom-7 flex items-end justify-between gap-4 max-[420px]:inset-x-5 max-[420px]:bottom-5">
                <p className="t-price font-28 text-white">
                  {country === "USA" ? "Two yearly visits" : <>{plan.priceLabel}<span className="font-14 font-medium tracking-normal text-white/80"> / {plan.cadence}</span></>}
                </p>
                <p className="text-right t-caption text-white/85">
                  One membership
                  <span className="block text-white/85">{country === "USA" ? "the full panel each time" : "covers your family"}</span>
                </p>
              </div>
            </div>
            {/* frosted glass perk tags pinned to the card */}
            <span className="absolute -right-4 top-[-18px] rotate-[3deg] rounded-full border border-white/30 bg-white/12 px-4 py-2 t-chip text-white shadow-[inset_0_1px_0_rgba(255,255,255,.3),0_18px_40px_-20px_rgba(0,0,0,.7)] backdrop-blur-xl backdrop-saturate-150 max-[420px]:right-0">
              {tags[0]}
            </span>
            <span className="absolute -bottom-5 left-6 rotate-[-2deg] rounded-full border border-white/30 bg-white/12 px-4 py-2 t-chip text-white shadow-[inset_0_1px_0_rgba(255,255,255,.3),0_18px_40px_-20px_rgba(0,0,0,.7)] backdrop-blur-xl backdrop-saturate-150 max-[420px]:left-0">
              {tags[1]}
            </span>
          </div>

          <div className="mt-12 rounded-[24px] border border-white/12 bg-white/[.05] p-7 backdrop-blur-md max-[600px]:p-5">
            <div className="flex items-center justify-between gap-3">
              <p className="t-label text-white">Membership</p>
              <span className="rounded-full border border-white/20 bg-white/[.07] px-3 py-1 t-eyebrow text-white/80">Optional</span>
            </div>
            <ul className="mt-5 grid gap-3">
              {perks.map((perk) => (
                <li key={perk.title} className="flex items-start gap-3 t-secondary text-white/90">
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand-bright/15 text-brand-bright"><Check className="h-3 w-3" /></span>
                  {perk.title}
                </li>
              ))}
            </ul>
            <p className="mt-5 border-t border-white/10 pt-4 t-caption text-white/80">
              <>Not required to sign up. Add it anytime from your account for {plan.priceLabel} a {plan.cadence}.</>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
