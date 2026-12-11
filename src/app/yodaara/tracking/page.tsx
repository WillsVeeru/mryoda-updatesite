import type { Metadata } from "next";
import Link from "next/link";
import Reveal from "@/components/yodaara/Reveal";

export const metadata: Metadata = {
  title: "Track Your Booking · Yodaara",
  description:
    "Follow your Yodaara booking from confirmation through appointment, results, and specialist review.",
};

const trackingSteps = [
  {
    title: "Booking confirmed",
    body: "Your booking and contact details have been received.",
    state: "complete",
  },
  {
    title: "Coordinator review",
    body: "A care coordinator is reviewing the booking and will confirm the next appointment detail.",
    state: "current",
  },
  {
    title: "Appointment or collection",
    body: "The confirmed date, time, and preparation guidance will appear here.",
    state: "upcoming",
  },
  {
    title: "Results and walkthrough",
    body: "You will be notified when results are ready, followed by a specialist review.",
    state: "upcoming",
  },
] as const;

export default function TrackingPage() {
  return (
    <section className="relative isolate min-h-[calc(100svh-4rem)] overflow-hidden bg-cream pb-16 pt-24 sm:pt-28 lg:pb-20">
      <div
        aria-hidden
        className="pointer-events-none absolute -left-48 top-0 h-[34rem] w-[34rem] rounded-full bg-orange/[0.07] blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-52 bottom-0 h-[36rem] w-[36rem] rounded-full bg-[#72a9c6]/10 blur-3xl"
      />

      <div className="site-container relative">
        <div className="grid items-end gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
          <div>
            <Reveal effect="fade">
              <p className="t-eyebrow">
                Booking tracking
              </p>
            </Reveal>
            <Reveal effect="up" delay={70}>
              <h1 className="mt-3 max-w-[760px] t-h1 font-56 max-[600px]:font-40">
                Track what happens next.
              </h1>
            </Reveal>
          </div>
          <Reveal effect="up" delay={130}>
            <div className="flex items-start gap-3 rounded-[1.25rem] border border-[#5a8d64]/20 bg-[#e8f0e8]/80 p-4 text-[#486c4f]">
              <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-[#5a8d64] shadow-[0_0_0_6px_rgba(90,141,100,0.1)]" />
              <div>
                <p className="font-semibold">Booking confirmed</p>
                <p className="mt-1 text-[15px] leading-relaxed opacity-90">
                  Your care coordinator is preparing the next update.
                </p>
              </div>
            </div>
          </Reveal>
        </div>

        <div className="mt-9 grid items-start gap-6 lg:mt-12 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-8">
          <Reveal effect="up" delay={170}>
            <div className="rounded-[2rem] border border-line bg-paper/90 p-5 shadow-[0_36px_100px_-54px_rgba(43,33,24,0.42)] sm:rounded-[2.5rem] sm:p-8 lg:p-10">
              <div className="flex flex-col gap-3 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="t-eyebrow text-ink-3">
                    Current journey
                  </p>
                  <h2 className="mt-2 t-title-lg sm:text-3xl">
                    From booking to answers
                  </h2>
                </div>
                <span className="t-secondary">Step 2 of 4</span>
              </div>

              <ol className="mt-7">
                {trackingSteps.map((step, index) => {
                  const isComplete = step.state === "complete";
                  const isCurrent = step.state === "current";
                  return (
                    <li
                      key={step.title}
                      className="relative grid grid-cols-[2.5rem_minmax(0,1fr)] gap-4 pb-8 last:pb-0"
                    >
                      {index < trackingSteps.length - 1 && (
                        <span
                          aria-hidden
                          className={`absolute bottom-0 left-[1.22rem] top-10 w-px ${
                            isComplete ? "bg-orange" : "bg-line"
                          }`}
                        />
                      )}
                      <span
                        aria-hidden
                        className={`relative z-10 grid h-10 w-10 place-items-center rounded-full border text-[14px] font-semibold ${
                          isComplete
                            ? "border-orange bg-orange text-cream"
                            : isCurrent
                              ? "border-ink bg-ink text-cream shadow-[0_0_0_5px_rgba(43,33,24,0.07)]"
                              : "border-line bg-paper text-ink-3"
                        }`}
                      >
                        {isComplete ? "✓" : index + 1}
                      </span>
                      <div className="pt-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3
                            className={`t-title-sm ${
                              step.state === "upcoming"
                                ? "text-ink-3"
                                : "text-ink"
                            }`}
                          >
                            {step.title}
                          </h3>
                          {isCurrent && (
                            <span className="rounded-full bg-orange/10 px-2.5 py-1 text-[13px] font-bold uppercase tracking-[0.06em] text-accentink">
                              In progress
                            </span>
                          )}
                        </div>
                        <p
                          className={`mt-2 max-w-2xl t-secondary ${
                            step.state === "upcoming"
                              ? "text-ink-3"
                              : "text-ink-2"
                          }`}
                        >
                          {step.body}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
          </Reveal>

          <Reveal effect="up" delay={230}>
            <aside className="rounded-[2rem] bg-ink p-6 text-cream shadow-lift sm:p-7">
              <p className="t-eyebrow text-cream/80">
                What to expect
              </p>
              <h2 className="mt-3 t-title-lg text-cream">
                We&apos;ll notify you at every meaningful step.
              </h2>
              <p className="mt-4 t-secondary text-cream/85">
                Appointment details, preparation guidance, and result updates
                will remain connected to this booking.
              </p>
              <div className="mt-6 border-t border-cream/12 pt-6">
                <p className="t-secondary text-cream/80">Need assistance?</p>
                <Link
                  href="/yodaara/get-started"
                  className="mt-3 inline-flex items-center gap-2 font-semibold text-peach transition-colors hover:text-cream"
                >
                  View support options
                  <span aria-hidden>→</span>
                </Link>
              </div>
            </aside>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
