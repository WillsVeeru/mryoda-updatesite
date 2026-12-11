"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { checkout } from "@/lib/yodaara/content";
import { useRegion } from "@/context/region.context";
import { membershipDisplay, TIER } from "@/components/marketing/MembershipTierCard";
import YdIcon from "./YdIcon";

type CheckoutStep = "cart" | "details" | "payment";
type ProductKind = "screening" | "frat" | "panel";
type CollectionKind = "home" | "clinic";
type AuthorizationKind = "upload" | "consult";

type ContactDetails = {
  guardianName: string;
  email: string;
  phone: string;
  childName: string;
  screeningTime: string;
  address: string;
  collectionTime: string;
};

const EMPTY_DETAILS: ContactDetails = {
  guardianName: "",
  email: "",
  phone: "",
  childName: "",
  screeningTime: "",
  address: "",
  collectionTime: "",
};

const STEPS: { key: CheckoutStep; label: string }[] = [
  { key: "cart", label: "Review" },
  { key: "details", label: "Details" },
  { key: "payment", label: "Payment" },
];

const PRODUCT_SWITCHER: {
  key: ProductKind;
  label: string;
  price: string;
  priceIN: string;
}[] = [
  { key: "screening", label: "Screening call", price: "$99", priceIN: "Free" },
  { key: "frat", label: "FRAT test", price: "$249", priceIN: "₹12,999" },
  { key: "panel", label: "Full panel", price: "$2,490", priceIN: "₹1,00,000" },
];

/* India (Joey's India brief, 2026-10-12): the screening call is free, FRAT and the full panel come with
   12 months of Mr Yoda Initial Membership, and a custom panel is priced by the team after a call. */
const IN_PRICES = { screening: "Free", frat: "₹12,999", fratWas: "₹14,999", panel: "₹1,00,000", custom: "Price confirmed by our team" };

const fieldClass =
  "mt-2 w-full rounded-2xl border border-line bg-cream/45 px-4 py-4 text-base text-ink outline-none transition-[border-color,background-color,box-shadow] duration-300 placeholder:text-ink-soft/45 hover:border-ink/20 focus:border-orange focus:bg-paper focus:shadow-[0_0_0_4px_rgba(226,86,30,0.09)]";

const surfaceClass =
  "rounded-[2rem] border border-line/90 bg-paper/90 p-5 shadow-[0_36px_100px_-52px_rgba(43,33,24,0.45)] backdrop-blur-sm sm:rounded-[2.5rem] sm:p-8 lg:p-10";

function boundedCount(value: string | null, fallback: number, maximum: number) {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 && parsed <= maximum
    ? parsed
    : fallback;
}

function boundedPrice(value: string | null, fallback: number) {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 && parsed <= 100_000
    ? parsed
    : fallback;
}

function scrollToWorkspace() {
  const reduced = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  document.getElementById("checkout-workspace")?.scrollIntoView({
    behavior: reduced ? "auto" : "smooth",
    block: "start",
  });
}

function ProductGlyph({
  product,
  compact = false,
}: {
  product: ProductKind;
  compact?: boolean;
}) {
  /* Flex Line: phone for the screening call, blood sample for FRAT, clipboard check for the panel */
  return <YdIcon name={product} className={compact ? "h-6 w-6" : "h-12 w-12"} strokeWidth={compact ? 1.6 : 1.1} />;
}

function Field({
  label,
  hint,
  className = "",
  ...props
}: InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  hint?: string;
}) {
  return (
    <label className={`block t-label font-semibold ${className}`}>
      <span>{label}</span>
      {hint && (
        <span className="ml-2 font-normal text-ink-3">{hint}</span>
      )}
      <input {...props} className={fieldClass} />
    </label>
  );
}

function ChoiceCard({
  name,
  value,
  title,
  description,
  icon,
  badge,
  checked,
  required,
  onChange,
}: {
  name: string;
  value: string;
  title: string;
  description: string;
  icon: ReactNode;
  badge?: string;
  checked: boolean;
  required?: boolean;
  onChange: () => void;
}) {
  return (
    <label
      className={`yd-checkout-choice group relative flex cursor-pointer gap-4 rounded-[1.35rem] border p-4 transition-all duration-300 sm:p-5 ${
        checked
          ? "border-orange bg-apricot/55 shadow-[0_18px_45px_-32px_rgba(226,86,30,0.65)]"
          : "border-line bg-paper hover:-translate-y-0.5 hover:border-ink/25 hover:shadow-soft"
      }`}
    >
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        required={required}
        onChange={onChange}
        className="sr-only"
      />
      <span
        aria-hidden
        className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl text-sm font-semibold transition-colors ${
          checked ? "bg-orange text-cream" : "bg-cream-deep text-ink-soft"
        }`}
      >
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-2">
          <span className="t-label font-semibold">{title}</span>
          {badge && (
            <span className="rounded-full bg-orange/10 px-2.5 py-1 text-[13px] font-bold uppercase tracking-[0.06em] text-accentink">
              {badge}
            </span>
          )}
        </span>
        <span className="mt-1 block t-secondary">
          {description}
        </span>
      </span>
      <span
        aria-hidden
        className={`mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 transition-all ${
          checked ? "border-orange bg-orange" : "border-ink/20"
        }`}
      >
        {checked && <span className="h-1.5 w-1.5 rounded-full bg-cream" />}
      </span>
    </label>
  );
}

function CardPaymentMark() {
  return (
    <div className="flex items-center gap-2 text-ink">
      <YdIcon name="card" className="h-6 w-6" />
      <span className="text-[11px] font-bold leading-[1.05] tracking-[-0.02em] text-ink-2">
        VISA
        <br />
        MC
      </span>
    </div>
  );
}

function ApplePayMark() {
  return (
    <div className="flex items-center gap-1 text-ink">
      <svg viewBox="0 0 24 24" aria-hidden className="h-[1.15rem] w-[1.15rem]">
        <path
          fill="currentColor"
          d="M16.7 12.8c0-2.7 2.2-4 2.3-4.1a5 5 0 0 0-4-2.2c-1.7-.2-3.3 1-4.1 1-.9 0-2.2-1-3.6-1-1.8 0-3.5 1.1-4.5 2.7-1.9 3.3-.5 8.2 1.4 10.9.9 1.3 2 2.8 3.4 2.7 1.4-.1 1.9-.9 3.5-.9 1.7 0 2.1.9 3.6.9s2.4-1.3 3.3-2.7a12 12 0 0 0 1.5-3.1 4.8 4.8 0 0 1-2.8-4.2ZM13.9 4.8A4.8 4.8 0 0 0 15 .9a4.9 4.9 0 0 0-3.3 1.7 4.6 4.6 0 0 0-1.1 3.6c1.2.1 2.5-.6 3.3-1.4Z"
        />
      </svg>
      <span className="text-[0.92rem] font-semibold tracking-[-0.04em]">
        Pay
      </span>
    </div>
  );
}

function GooglePayMark() {
  return (
    <div className="flex items-center gap-1 text-ink">
      <svg viewBox="0 0 24 24" aria-hidden className="h-[1.15rem] w-[1.15rem]">
        <path
          fill="#4285F4"
          d="M22.6 12.3c0-.8-.1-1.6-.2-2.3H12v4.3h5.9a5 5 0 0 1-2.2 3.3v2.8h3.6c2.1-2 3.3-4.8 3.3-8.1Z"
        />
        <path
          fill="#34A853"
          d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.8a6.6 6.6 0 0 1-9.9-3.4H2.2V17A11 11 0 0 0 12 23Z"
        />
        <path
          fill="#FBBC05"
          d="M5.8 14.1A6.6 6.6 0 0 1 5.5 12c0-.7.1-1.4.3-2.1V7.2H2.2A11 11 0 0 0 1 12c0 1.8.4 3.5 1.2 4.9l3.6-2.8Z"
        />
        <path
          fill="#EA4335"
          d="M12 5.4c1.6 0 3.1.6 4.2 1.6l3.2-3.1A10.6 10.6 0 0 0 12 1a11 11 0 0 0-9.8 6.2l3.6 2.7A6.6 6.6 0 0 1 12 5.4Z"
        />
      </svg>
      <span className="text-[0.92rem] font-medium tracking-[-0.04em]">
        Pay
      </span>
    </div>
  );
}

function HealthPaymentMark() {
  return (
    <div className="flex items-center gap-2 text-[#31705d]">
      <YdIcon name="shield" className="h-6 w-6" />
      <span className="text-[11px] font-extrabold leading-none tracking-[-0.02em]">
        HSA
        <br />
        FSA
      </span>
    </div>
  );
}

function UpiMark() {
  return (
    <span className="text-[0.95rem] font-extrabold italic tracking-[-0.03em] text-ink">
      UPI
    </span>
  );
}

function PaymentChoice({
  value,
  title,
  description,
  mark,
  badge,
  checked,
  onChange,
}: {
  value: string;
  title: string;
  description: string;
  mark: ReactNode;
  badge?: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <label
      className={`yd-payment-choice group relative grid cursor-pointer grid-cols-[4rem_minmax(0,1fr)_1.25rem] items-start gap-4 rounded-[1.4rem] border p-4 transition-all duration-300 sm:p-5 ${
        checked
          ? "border-orange bg-apricot/45 shadow-[0_20px_48px_-34px_rgba(226,86,30,0.72)]"
          : "border-line bg-paper hover:-translate-y-0.5 hover:border-ink/25 hover:shadow-soft"
      }`}
    >
      <input
        type="radio"
        name="payment-method"
        value={value}
        checked={checked}
        required
        onChange={onChange}
        className="sr-only"
      />
      <span
        aria-hidden
        className="grid h-12 w-16 place-items-center rounded-xl border border-ink/10 bg-white shadow-[0_8px_20px_-16px_rgba(43,33,24,0.5)]"
      >
        {mark}
      </span>
      <span className="min-w-0 pt-0.5">
        <span className="flex flex-wrap items-center gap-2">
          <span className="t-label font-semibold">{title}</span>
          {badge && (
            <span className="rounded-full bg-[#31705d]/10 px-2 py-1 text-[13px] font-bold uppercase tracking-[0.06em] text-[#31705d]">
              {badge}
            </span>
          )}
        </span>
        <span className="mt-1.5 block t-secondary">
          {description}
        </span>
      </span>
      <span
        aria-hidden
        className={`mt-1 grid h-5 w-5 place-items-center rounded-full border-2 transition-all ${
          checked ? "border-orange bg-orange" : "border-ink/20 bg-paper"
        }`}
      >
        {checked && <span className="h-1.5 w-1.5 rounded-full bg-cream" />}
      </span>
    </label>
  );
}

function SectionTitle({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="yd-checkout-section-title">
      <p className="t-eyebrow">
        {eyebrow}
      </p>
      <h2 className="mt-2.5 t-h2 leading-tight tracking-[-0.035em] text-ink">
        {title}
      </h2>
      <p className="mt-3 max-w-2xl t-body">
        {description}
      </p>
    </div>
  );
}

export default function CheckoutFlow() {
  const searchParams = useSearchParams();
  const itemParam = searchParams.get("item");
  const product: ProductKind =
    itemParam === "frat" || itemParam === "panel" || itemParam === "screening"
      ? itemParam
      : "screening";

  const categories = boundedCount(searchParams.get("categories"), 8, 8);
  const tests = boundedCount(searchParams.get("tests"), 21, 21);
  const hasCustomPanel =
    searchParams.has("categories") || searchParams.has("tests");
  const customPrice = boundedPrice(
    searchParams.get("price"),
    Math.max(70, tests * 70)
  );
  const includesFrat =
    product === "frat" ||
    (product === "panel" && searchParams.get("frat") !== "0");
  const isCustomPanel = product === "panel" && hasCustomPanel;
  const { country } = useRegion();
  const india = country === "India";
  /* India's screening call is free: step 3 confirms the booking with no payment */
  const free = india && product === "screening";
  /* a custom panel in India is priced by the team, so its "price" is a line of text */
  const priceIsText = india && isCustomPanel;

  const [step, setStep] = useState<CheckoutStep>("cart");
  const [removed, setRemoved] = useState(false);
  const [collection, setCollection] = useState<CollectionKind>("home");
  const [authorization, setAuthorization] =
    useState<AuthorizationKind>("consult");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [checkoutReady, setCheckoutReady] = useState(false);
  const [details, setDetails] = useState<ContactDetails>(EMPTY_DETAILS);
  const dockRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const dock = dockRef.current;
    if (!india || !dock) return;
    const update = () => {
      document.body.style.setProperty("--yd-checkout-dock-height", `${dock.getBoundingClientRect().height}px`);
    };
    const observer = new ResizeObserver(update);
    observer.observe(dock);
    update();
    return () => {
      observer.disconnect();
      document.body.style.removeProperty("--yd-checkout-dock-height");
    };
  }, [india, checkoutReady, removed]);

  const parameterKey = searchParams.toString();

  useEffect(() => {
    setStep("cart");
    setRemoved(false);
    setCollection("home");
    setAuthorization("consult");
    setPaymentMethod("");
    setCheckoutReady(false);
    setDetails(EMPTY_DETAILS);
  }, [parameterKey]);

  const usdLine =
    product === "screening"
      ? {
          eyebrow: "Start with a conversation",
          title: "Screening Call",
          detail: "30-minute doctor-led conversation",
          price: "$99",
          inclusions: [
            "Structured screening conversation",
            "No referral or lab work required",
            "A clear recommendation for what comes next",
          ],
        }
      : product === "frat"
        ? {
            eyebrow: "Focused biological marker",
            title: "FRAT Test",
            detail: "Standalone FRAT IgG blood test",
            price: "$249",
            inclusions: [
              "Collection coordination",
              "Physician authorization pathway",
              "Physician-reviewed result",
            ],
          }
        : {
            eyebrow: isCustomPanel ? "Your tailored panel" : "Complete picture",
            title: isCustomPanel
              ? "Autism Decoder Panel, Custom"
              : "Autism Decoder Panel",
            detail: isCustomPanel
              ? `${categories} ${categories === 1 ? "category" : "categories"} · ${tests} ${tests === 1 ? "test" : "tests"}`
              : "8 categories · 21 tests",
            price: isCustomPanel
              ? `From $${customPrice.toLocaleString()}`
              : "$2,490",
            inclusions: [
              isCustomPanel
                ? `${tests} selected tests across ${categories} systems`
                : "All 21 tests across 8 systems",
              "Physician review of significant findings",
              "Plain-language report and next steps",
            ],
          };
  const cartLine: typeof usdLine & { was?: string; note?: string } = !india
    ? usdLine
    : product === "screening"
      ? {
          ...usdLine,
          detail: "30-minute doctor-led conversation using the CARS assessment",
          price: IN_PRICES.screening,
          inclusions: [
            "Doctor-led, using the CARS assessment",
            "No referral or lab work required",
            "A clear recommendation for what comes next",
          ],
          note: "Free. No payment needed.",
        }
      : product === "frat"
        ? {
            ...usdLine,
            detail: "FRAT IgG blood test + 12 months Initial Membership",
            price: IN_PRICES.frat,
            was: IN_PRICES.fratWas,
            inclusions: [
              "One sample, collected at home",
              "Doctor's authorisation arranged after booking",
              "12 months of Mr Yoda Initial Membership",
            ],
            note: "Includes 12 months of Mr Yoda Initial Membership.",
          }
        : isCustomPanel
          ? {
              ...usdLine,
              price: IN_PRICES.custom,
              inclusions: [
                `${tests} selected tests across ${categories} systems`,
                "A genetic counsellor walkthrough of every result",
                "Custom panels do not include membership",
              ],
              note: "Our team will call you with the price. Custom panels do not include membership.",
            }
          : {
              ...usdLine,
              detail: "8 categories · 21 tests · 12 months Initial Membership",
              price: IN_PRICES.panel,
              inclusions: [
                "All 21 tests across 8 systems",
                "A genetic counsellor walkthrough of every result",
                "12 months of Mr Yoda Initial Membership",
              ],
              note: "Includes 12 months of Mr Yoda Initial Membership.",
            };
  /* the price as it is set everywhere it appears; a text "price" takes a smaller face */
  const priceClass = (size: string) => (priceIsText ? "t-label font-semibold" : `t-price ${size}`);

  const stepIndex = STEPS.findIndex((item) => item.key === step);

  const moveTo = (nextStep: CheckoutStep) => {
    setStep(nextStep);
    setCheckoutReady(false);
    requestAnimationFrame(scrollToWorkspace);
  };

  const submitDetails = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    moveTo("payment");
  };

  const finishCheckout = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setCheckoutReady(true);
    requestAnimationFrame(scrollToWorkspace);
  };

  if (removed) {
    return (
      <div
        id="checkout-workspace"
        className="checkout-panel-in scroll-mt-28 rounded-[2.25rem] border border-line bg-paper/90 p-7 text-center shadow-lift sm:p-12"
      >
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-apricot text-accentink">
          <YdIcon name="cart" className="h-8 w-8" strokeWidth={1.3} />
        </div>
        <h2 className="mt-6 t-h3">
          Your cart is empty.
        </h2>
        <p className="mx-auto mt-3 max-w-lg t-body">
          Pick the starting point that feels right. You can review it here
          before sharing any details.
        </p>
        <div className="mx-auto mt-8 grid max-w-3xl gap-3 sm:grid-cols-3">
          {PRODUCT_SWITCHER.map((option) => (
            <Link
              key={option.key}
              href={`/yodaara/checkout?item=${option.key}`}
              onClick={() => setRemoved(false)}
              className="group rounded-2xl border border-line bg-cream/40 p-5 text-left transition-all duration-300 hover:-translate-y-1 hover:border-orange/35 hover:bg-paper hover:shadow-soft"
            >
              <span className="t-label font-semibold">
                {option.label}
              </span>
              <span className="mt-2 block t-price text-[20px]">
                {india ? option.priceIN : option.price}
              </span>
            </Link>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div id="checkout-workspace" className="scroll-mt-28">
      {india && !checkoutReady && (
        <div className="yd-checkout-back">
          {step === "cart" ? (
            <Link href="/yodaara/get-started#entry-points" className="yd-back-link"><YdIcon name="arrow-left" className="h-4 w-4" />Back to booking options</Link>
          ) : (
            <button type="button" className="yd-back-link" onClick={() => moveTo(step === "payment" ? "details" : "cart")}><YdIcon name="arrow-left" className="h-4 w-4" />{step === "payment" ? "Back to details" : "Back to review"}</button>
          )}
        </div>
      )}
      {/* segmented rail — one track per step, no containing box */}
      <nav aria-label="Checkout progress" className="yd-checkout-progress mb-8">
        <ol className="flex items-start gap-3 sm:gap-5">
          {STEPS.map((item, index) => {
            const isCurrent = item.key === step && !checkoutReady;
            const isComplete = index < stepIndex || checkoutReady;
            const canVisit = index < stepIndex;
            const fill = isComplete || (india && isCurrent) ? 1 : isCurrent ? 0.5 : 0;

            return (
              <li key={item.key} className="min-w-0 flex-1">
                <button
                  type="button"
                  disabled={!canVisit}
                  onClick={() => canVisit && moveTo(item.key)}
                  aria-current={isCurrent ? "step" : undefined}
                  data-step-state={isComplete ? "complete" : isCurrent ? "current" : "upcoming"}
                  className="group block w-full text-left focus-visible:outline-none disabled:cursor-default"
                >
                  <span className="yd-step-track block h-[3px] overflow-hidden rounded-full bg-line">
                    <span
                      className="yd-step-fill block h-full origin-left rounded-full bg-gradient-to-r from-orange to-orange-deep transition-transform duration-[900ms] ease-out motion-reduce:transition-none"
                      style={{ transform: `scaleX(${fill})` }}
                    />
                  </span>

                  <span className="mt-3.5 flex items-center gap-2.5">
                    <span
                      aria-hidden
                      className={`grid h-[1.4rem] w-[1.4rem] shrink-0 place-items-center rounded-full text-[13px] font-semibold transition-all duration-500 ${
                        isComplete
                          ? "bg-orange text-cream"
                          : isCurrent
                            ? "bg-ink text-cream shadow-[0_0_0_4px_rgba(226,86,30,0.14)]"
                            : "border border-ink/20 text-ink-soft group-hover:border-ink/35"
                      }`}
                    >
                      {isComplete ? (
                        <YdIcon name="check" className="h-3 w-3" strokeWidth={2.6} />
                      ) : (
                        index + 1
                      )}
                    </span>
                    <span
                      className={`truncate text-[13px] uppercase tracking-[0.1em] transition-colors duration-500 ${
                        isCurrent
                          ? "font-bold text-ink"
                          : "font-semibold text-ink-soft"
                      }`}
                    >
                      {free && item.key === "payment" ? "Confirm" : item.label}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      <div className="yd-checkout-columns grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start lg:gap-8">
        <main key={`${step}-${checkoutReady}`} className="checkout-panel-in">
          {step === "cart" && (
            <section className={surfaceClass}>
              <SectionTitle
                eyebrow="Step 1 of 3"
                title="Review your choice"
                description="Nothing is submitted yet. Make sure this is the right starting point before continuing."
              />

              <div className="yd-cart-product mt-8 overflow-hidden rounded-[1.75rem] border border-line bg-cream/30">
                <div className="grid sm:grid-cols-[150px_minmax(0,1fr)]">
                  {!india && <div className="flex min-h-40 items-center justify-center bg-gradient-to-br from-orange to-orange-deep p-6 text-cream">
                    <ProductGlyph product={product} />
                  </div>}
                  <div className="yd-cart-details flex flex-col justify-between gap-6 p-6 sm:p-7">
                    <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
                      <div>
                        <p className="t-eyebrow">
                          {cartLine.eyebrow}
                        </p>
                        <h3 className="mt-2 t-title-lg">
                          {cartLine.title}
                        </h3>
                        <p className="mt-2 t-secondary">
                          {cartLine.detail}
                        </p>
                      </div>
                      <p className={`shrink-0 sm:text-right ${priceClass("text-[24px]")}`}>
                        {cartLine.price}
                        {cartLine.was && <span className="ml-2 t-price-was">{cartLine.was}</span>}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-line pt-4">
                      <Link
                        href="/yodaara/get-started#entry-points"
                        className="t-label font-semibold transition-colors hover:text-accentink"
                      >
                        Change selection
                      </Link>
                      {product === "panel" && (
                        <Link
                          href="/yodaara/panel#configurator"
                          className="t-label font-semibold transition-colors hover:text-accentink"
                        >
                          Customize panel
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={() => setRemoved(true)}
                        className="t-secondary transition-colors hover:text-accentink"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="yd-cart-inclusions mt-6 rounded-[1.5rem] bg-apricot/55 p-5 sm:p-6">
                <p className="t-eyebrow text-ink-3">
                  Included
                </p>
                <ul className="mt-4 grid gap-3 sm:grid-cols-3">
                  {cartLine.inclusions.map((item) => (
                    <li key={item} className="flex gap-2.5 t-secondary text-ink">
                      <span className="mt-1 grid h-[1.1rem] w-[1.1rem] shrink-0 place-items-center rounded-full bg-orange text-cream">
                        <YdIcon name="check" className="h-2.5 w-2.5" strokeWidth={2.6} />
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 flex justify-end border-t border-line pt-6">
                <button
                  type="button"
                  onClick={() => moveTo("details")}
                  className="ybtn ybtn-primary shrink-0"
                >
                  Continue to details
                  <YdIcon name="arrow-right" className="h-4 w-4" strokeWidth={2} />
                </button>
              </div>
            </section>
          )}

          {step === "details" && (
            <form id="checkout-details-form" onSubmit={submitDetails} className={surfaceClass}>
              <SectionTitle
                eyebrow="Step 2 of 3"
                title="Tell us about your family"
                description="We only ask for details needed to coordinate your appointment and results."
              />

              <div className="mt-8 grid gap-5 sm:grid-cols-2">
                <Field
                  label="Parent or guardian name"
                  name="guardian-name"
                  autoComplete="name"
                  required
                  value={details.guardianName}
                  onChange={(event) =>
                    setDetails((current) => ({
                      ...current,
                      guardianName: event.target.value,
                    }))
                  }
                />
                <Field
                  label="Child's first name"
                  hint="Optional"
                  name="child-name"
                  autoComplete="off"
                  value={details.childName}
                  onChange={(event) =>
                    setDetails((current) => ({
                      ...current,
                      childName: event.target.value,
                    }))
                  }
                />
                <Field
                  label="Email address"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={details.email}
                  onChange={(event) =>
                    setDetails((current) => ({
                      ...current,
                      email: event.target.value,
                    }))
                  }
                />
                <Field
                  label="Phone number"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  required
                  value={details.phone}
                  onChange={(event) =>
                    setDetails((current) => ({
                      ...current,
                      phone: event.target.value,
                    }))
                  }
                />
              </div>

              <div className="mt-6 flex gap-3 rounded-2xl border border-line bg-cream/35 p-4 t-secondary">
                <span
                  aria-hidden
                  className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-ink text-cream"
                >
                  <YdIcon name="check" className="h-3.5 w-3.5" strokeWidth={2.2} />
                </span>
                Your contact details are used only to coordinate this booking
                and provide access to results.
              </div>

              {product === "screening" ? (
                <fieldset className="mt-9 border-t border-line pt-8">
                  <legend className="t-title">
                    Choose a preferred time
                  </legend>
                  <p className="mt-2 t-secondary">
                    We will confirm availability before the appointment is
                    finalized.
                  </p>
                  <Field
                    label="Preferred date and time"
                    name="screening-time"
                    type="datetime-local"
                    required
                    className="mt-5 max-w-xl"
                    value={details.screeningTime}
                    onChange={(event) =>
                      setDetails((current) => ({
                        ...current,
                        screeningTime: event.target.value,
                      }))
                    }
                  />
                </fieldset>
              ) : (
                <>
                  <fieldset className="mt-9 border-t border-line pt-8">
                    <legend className="t-title">
                      How should we collect the sample?
                    </legend>
                    <p className="mt-2 max-w-2xl t-secondary">
                      Choose what is easiest now. The team will confirm the
                      exact appointment details with you.
                    </p>
                    <div className="mt-5 grid gap-3 sm:grid-cols-2">
                      <ChoiceCard
                        name="collection"
                        value="home"
                        title="Home collection"
                        description="We coordinate a visit to your address."
                        icon={<YdIcon name="home" className="h-5 w-5" />}
                        checked={collection === "home"}
                        onChange={() => setCollection("home")}
                      />
                      <ChoiceCard
                        name="collection"
                        value="clinic"
                        title="In-clinic"
                        description="Visit a coordinated collection location."
                        icon={<YdIcon name="clinic" className="h-5 w-5" />}
                        checked={collection === "clinic"}
                        onChange={() => setCollection("clinic")}
                      />
                    </div>

                    {collection === "home" && (
                      <div className="checkout-panel-in mt-5 grid gap-5">
                        <Field
                          label="Collection address"
                          name="collection-address"
                          autoComplete="street-address"
                          required
                          value={details.address}
                          onChange={(event) =>
                            setDetails((current) => ({
                              ...current,
                              address: event.target.value,
                            }))
                          }
                        />
                        <Field
                          label="Preferred collection date and time"
                          name="collection-time"
                          type="datetime-local"
                          required
                          value={details.collectionTime}
                          onChange={(event) =>
                            setDetails((current) => ({
                              ...current,
                              collectionTime: event.target.value,
                            }))
                          }
                        />
                      </div>
                    )}
                  </fieldset>

                  {includesFrat && (
                    <fieldset className="mt-9 border-t border-line pt-8">
                      <legend className="t-title">
                        {india ? "Doctor's authorisation" : "Physician authorization"}
                      </legend>
                      <p className="mt-2 max-w-2xl t-secondary">
                        {india
                          ? "FRAT needs a doctor's authorisation. Pick either option and we will guide the next step. It will not delay your booking."
                          : "FRAT requires authorization. Pick either option and we will guide the next step."}
                      </p>
                      <div className="mt-5 grid gap-3 sm:grid-cols-2">
                        <ChoiceCard
                          name="authorization"
                          value="consult"
                          title={india ? "Quick doctor consult" : "Quick physician consult"}
                          description={india ? "Let Yodaara arrange a quick clinical intake." : "Let Yodaara coordinate authorization."}
                          icon={<YdIcon name="physician" className="h-5 w-5" />}
                          badge="Recommended"
                          checked={authorization === "consult"}
                          onChange={() => setAuthorization("consult")}
                        />
                        <ChoiceCard
                          name="authorization"
                          value="upload"
                          title="Upload a prescription"
                          description={india ? "Use an existing doctor's prescription." : "Use an existing physician order."}
                          icon={<YdIcon name="upload" className="h-5 w-5" />}
                          checked={authorization === "upload"}
                          onChange={() => setAuthorization("upload")}
                        />
                      </div>

                      {authorization === "upload" && (
                        <label className="checkout-panel-in mt-5 block t-label font-semibold">
                          Prescription file
                          <span className="ml-2 font-normal text-ink-3">
                            PDF, JPG or PNG
                          </span>
                          <input
                            name="prescription"
                            type="file"
                            accept=".pdf,.jpg,.jpeg,.png"
                            required
                            className={`${fieldClass} file:mr-4 file:rounded-full file:border-0 file:bg-ink file:px-4 file:py-2 file:text-sm file:font-semibold file:text-cream`}
                          />
                        </label>
                      )}
                    </fieldset>
                  )}
                </>
              )}

              <div className="mt-9 flex flex-col-reverse gap-3 border-t border-line pt-6 sm:flex-row sm:justify-between">
                <button
                  type="button"
                  onClick={() => moveTo("cart")}
                  className="ybtn ybtn-ghost"
                >
                  ← Back to review
                </button>
                <button type="submit" className="ybtn ybtn-primary">
                  {free ? "Continue to confirm" : "Continue to payment"}
                  <YdIcon name="arrow-right" className="h-4 w-4" strokeWidth={2} />
                </button>
              </div>
            </form>
          )}

          {step === "payment" && (
            <form id="checkout-payment-form" onSubmit={finishCheckout} className={surfaceClass}>
              {checkoutReady ? (
                <div className="checkout-panel-in py-3" aria-live="polite">
                  <div className="checkout-success-mark grid h-20 w-20 place-items-center rounded-full bg-orange text-cream">
                    <YdIcon name="check" className="h-9 w-9" strokeWidth={2} />
                  </div>
                  <p className="mt-7 t-eyebrow">
                    Booking confirmed
                  </p>
                  <h2 className="mt-3 max-w-[640px] t-h2 text-ink">
                    You&apos;re booked. We&apos;ll guide what happens next.
                  </h2>
                  <p className="mt-5 max-w-2xl t-body">
                    A confirmation has been sent to{" "}
                    <span className="font-semibold text-ink">
                      {details.email || "your email"}
                    </span>
                    . Follow collection, appointment, and report updates from
                    your tracking page.
                  </p>
                  {!free && (
                    <div className="mt-7 rounded-2xl border border-orange/20 bg-apricot/55 p-5">
                      <p className="t-label font-semibold">
                        Selected payment method
                      </p>
                      <p className="mt-1 t-secondary">
                        {paymentMethod}
                      </p>
                    </div>
                  )}
                  <div className="mt-8 flex flex-wrap gap-3">
                    <Link
                      href="/yodaara/tracking"
                      className="ybtn ybtn-primary"
                    >
                      Track your booking
                      <YdIcon name="arrow-right" className="h-4 w-4" strokeWidth={2} />
                    </Link>
                    <Link
                      href="/yodaara"
                      className="ybtn ybtn-ghost"
                    >
                      Return home
                    </Link>
                  </div>
                </div>
              ) : (
                <>
                  <SectionTitle
                    eyebrow="Step 3 of 3"
                    title={free ? "Confirm your booking" : "Choose how you would like to pay"}
                    description={free ? "The screening call is free. No payment needed." : checkout.payment}
                  />

                  {/* India: UPI, cards and netbanking (no Apple Pay or HSA / FSA); the free screening call skips this */}
                  {india && !free && (
                    <div className="yd-payment-options mt-8 grid gap-3 sm:grid-cols-2">
                      <PaymentChoice
                        value="UPI"
                        title="UPI"
                        description="Google Pay, PhonePe, Paytm or any UPI app."
                        mark={<UpiMark />}
                        checked={paymentMethod === "UPI"}
                        onChange={() => setPaymentMethod("UPI")}
                      />
                      <PaymentChoice
                        value="Card"
                        title="Credit or debit card"
                        description="Visa, Mastercard and RuPay."
                        mark={<CardPaymentMark />}
                        checked={paymentMethod === "Card"}
                        onChange={() => setPaymentMethod("Card")}
                      />
                      <PaymentChoice
                        value="Netbanking"
                        title="Netbanking"
                        description="All major Indian banks."
                        mark={<YdIcon name="bank" className="h-6 w-6" />}
                        checked={paymentMethod === "Netbanking"}
                        onChange={() => setPaymentMethod("Netbanking")}
                      />
                    </div>
                  )}

                  {!india && (
                  <div className="mt-8 grid gap-3 sm:grid-cols-2">
                    <PaymentChoice
                      value="Card"
                      title="Credit or debit card"
                      description="Visa, Mastercard, and American Express."
                      mark={<CardPaymentMark />}
                      checked={paymentMethod === "Card"}
                      onChange={() => setPaymentMethod("Card")}
                    />
                    <PaymentChoice
                      value="Apple Pay"
                      title="Apple Pay"
                      description="Use a saved card on a supported Apple device."
                      mark={<ApplePayMark />}
                      checked={paymentMethod === "Apple Pay"}
                      onChange={() => setPaymentMethod("Apple Pay")}
                    />
                    <PaymentChoice
                      value="Google Pay"
                      title="Google Pay"
                      description="Pay with a card saved to Google Wallet."
                      mark={<GooglePayMark />}
                      checked={paymentMethod === "Google Pay"}
                      onChange={() => setPaymentMethod("Google Pay")}
                    />
                    <PaymentChoice
                      value="HSA / FSA"
                      title="HSA or FSA"
                      description="Eligibility depends on your plan administrator."
                      mark={<HealthPaymentMark />}
                      badge="If eligible"
                      checked={paymentMethod === "HSA / FSA"}
                      onChange={() => setPaymentMethod("HSA / FSA")}
                    />
                  </div>
                  )}

                  {paymentMethod && !free && (
                    <div className="checkout-panel-in mt-6 flex gap-4 rounded-[1.5rem] border border-orange/20 bg-apricot/50 p-5">
                      <span
                        aria-hidden
                        className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-orange text-cream"
                      >
                        <YdIcon name="check" className="h-4 w-4" strokeWidth={2.2} />
                      </span>
                      <div>
                        <p className="font-semibold text-ink">
                          {paymentMethod} selected
                        </p>
                        <p className="mt-1 t-secondary">
                          Secure payment fields will be supplied by the approved
                          payment provider. This prototype does not collect
                          payment credentials.
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="mt-8 rounded-[1.5rem] border border-line bg-cream/35 p-5 sm:p-6">
                    <div className="flex items-start justify-between gap-5">
                      <div>
                        <p className="t-eyebrow text-ink-3">
                          Final review
                        </p>
                        <p className="mt-2 t-title-sm">
                          {cartLine.title}
                        </p>
                        <p className="mt-1 t-secondary">
                          {cartLine.detail}
                        </p>
                      </div>
                      <p className={`shrink-0 text-right ${priceClass("text-[20px]")}`}>
                        {cartLine.price}
                        {cartLine.was && <span className="ml-2 t-price-was">{cartLine.was}</span>}
                      </p>
                    </div>
                  </div>

                  <div className="mt-9 flex flex-col-reverse gap-3 border-t border-line pt-6 sm:flex-row sm:justify-between">
                    <button
                      type="button"
                      onClick={() => moveTo("details")}
                      className="ybtn ybtn-ghost"
                    >
                      ← Back to details
                    </button>
                    <button type="submit" className="ybtn ybtn-primary">
                      Confirm booking
                      <YdIcon name="arrow-right" className="h-4 w-4" strokeWidth={2} />
                    </button>
                  </div>
                </>
              )}
            </form>
          )}
        </main>

        <aside className="self-start lg:sticky lg:top-[calc(var(--host-header)+1rem)]">
          <div className="yd-checkout-summary overflow-hidden rounded-[2rem] bg-ink text-cream shadow-lift">
            <div className="p-6 sm:p-7">
              <div className="flex items-start justify-between gap-5">
                <div>
                  <p className="t-eyebrow text-cream/80">
                    Order summary
                  </p>
                  <h2 className="mt-3 t-title-lg text-cream">
                    {cartLine.title}
                  </h2>
                </div>
                {!india && <span className="yd-summary-glyph grid h-11 w-11 place-items-center rounded-xl bg-cream/8 text-orange">
                  <ProductGlyph product={product} compact />
                </span>}
              </div>

              <p className="mt-3 t-secondary text-cream/85">
                {cartLine.detail}
              </p>
              <div className="mt-6 flex items-end justify-between gap-4 border-t border-cream/12 pt-5">
                <span className="t-secondary text-cream/85">
                  Estimated total
                </span>
                <span className={`text-right text-cream ${priceClass("text-[24px]")}`}>
                  {cartLine.was && <span className="mr-2 t-price-was !text-cream/60">{cartLine.was}</span>}
                  {cartLine.price}
                </span>
              </div>
              {india && product !== "screening" && !isCustomPanel ? (
                <p className="yd-membership-reward" style={{ backgroundImage: TIER.initial.cardBg }}>
                  <span className="yd-reward-includes">Includes <strong>12 months</strong></span>
                  <span className="yd-reward-name"> of Mr Yoda </span>
                  <span className={`yd-reward-tier ${membershipDisplay.className}`}>Initial</span>
                  <span className="yd-reward-membership"> Membership.</span>
                </p>
              ) : (
                <p className="mt-2 t-caption text-cream/80">
                  {cartLine.note ?? "Example pricing. Final amount is confirmed before a live charge."}
                </p>
              )}

              {step !== "cart" && !checkoutReady && (
                <button
                  type="button"
                  onClick={() => moveTo("cart")}
                  className="mt-5 t-label font-semibold text-cream/90 underline decoration-cream/40 underline-offset-4 transition-colors hover:text-orange"
                >
                  Edit order
                </button>
              )}
            </div>

            {!india && <div className="grid grid-cols-3 gap-px border-t border-cream/10 bg-cream/10 text-center">
              {["CLIA", "HIPAA", "MD reviewed"].map((badge) => (
                <span
                  key={badge}
                  className="bg-ink px-2 py-3 text-[12px] font-semibold uppercase tracking-[0.06em] text-cream/80"
                >
                  {badge}
                </span>
              ))}
            </div>}
          </div>

          {includesFrat && (
            <div className="yd-checkout-note mt-4 rounded-[1.5rem] border border-orange/20 bg-apricot/65 p-5">
              <div className="flex gap-3">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-orange text-cream">
                  <YdIcon name="prescription" className="h-4 w-4" />
                </span>
                <div>
                  <p className="t-label font-semibold">
                    {india ? "Authorisation is arranged" : "Authorization is guided"}
                  </p>
                  <p className="mt-1 t-secondary">
                    {india
                      ? "FRAT needs a doctor's authorisation. We will arrange a quick clinical intake after you book. It will not delay your booking."
                      : "Upload an existing prescription or choose a quick physician consult. It will not block your booking."}
                  </p>
                </div>
              </div>
            </div>
          )}

          {india && (
            <ul className="yd-checkout-trust">
              {["NABL / CAP", "Doctor reviewed", "Private"].map((badge) => <li key={badge}>{badge}</li>)}
            </ul>
          )}

        </aside>
      </div>

      {/* ---------- mobile sticky summary + CTA ---------- */}
      {!checkoutReady && (
        <div ref={dockRef} className="checkout-sticky-bar fixed inset-x-0 bottom-0 z-[80] border-t border-line bg-paper/95 backdrop-blur-xl lg:hidden">
          <div className="site-container flex items-center justify-between gap-4 py-3">
            <div className="min-w-0">
              <p className="truncate t-eyebrow text-ink-3">
                {cartLine.title}
              </p>
              <p className={priceClass("text-[20px]")}>
                {cartLine.price}
              </p>
            </div>

            {step === "cart" && (
              <button
                type="button"
                onClick={() => moveTo("details")}
                className="ybtn ybtn-primary shrink-0 !px-6 !py-3.5"
              >
                Continue
              </button>
            )}
            {step === "details" && (
              <button
                type="submit"
                form="checkout-details-form"
                className="ybtn ybtn-primary shrink-0 !px-6 !py-3.5"
              >
                Continue
              </button>
            )}
            {step === "payment" && (
              <button
                type="submit"
                form="checkout-payment-form"
                className="ybtn ybtn-primary shrink-0 !px-6 !py-3.5"
              >
                Confirm
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
