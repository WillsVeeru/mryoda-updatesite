import type { Metadata } from "next";
import { Suspense } from "react";
import CheckoutFlow from "@/components/yodaara/CheckoutFlow";
import CheckoutGate from "@/components/yodaara/CheckoutGate";

export const metadata: Metadata = {
  title: "Secure Checkout · Yodaara",
  description:
    "Review your Yodaara booking, provide collection details, and choose a payment method.",
};

function CheckoutFallback() {
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div className="h-[34rem] animate-pulse rounded-[2rem] border border-line bg-paper/75" />
      <div className="h-[28rem] animate-pulse rounded-[2rem] border border-line bg-paper/75" />
    </div>
  );
}

export default function CheckoutPage() {
  // overflow-x-clip (not overflow-hidden) contains the decorative orbs without
  // creating a scroll container, which would break the sticky order summary.
  return (
    <section className="checkout-shell relative isolate z-[1] overflow-x-clip bg-cream pb-32 pt-24 sm:pt-28 lg:pb-20">
      <div
        aria-hidden
        className="pointer-events-none absolute -left-48 top-16 h-[34rem] w-[34rem] rounded-full bg-orange/[0.07] blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-48 top-1/3 h-[38rem] w-[38rem] rounded-full bg-apricot/80 blur-3xl"
      />

      <div className="site-container relative">
        <div className="yd-checkout-heading mb-7 grid items-end gap-3 sm:mb-8 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12">
          <div>
            <p className="t-eyebrow">
              Cart and checkout
            </p>
            <h1 className="mt-2 max-w-[760px] t-h1 font-56 max-[600px]:font-40">
              A clear next step, without the rush.
            </h1>
          </div>
          <p className="max-w-xl t-lead lg:pb-1">
            Review your choice, add the details needed for your appointment,
            then choose how you would like to pay.
          </p>
        </div>

        <Suspense fallback={<CheckoutFallback />}>
          <CheckoutGate>
            <CheckoutFlow />
          </CheckoutGate>
        </Suspense>
      </div>
    </section>
  );
}
