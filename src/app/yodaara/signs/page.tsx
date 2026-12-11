import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import Reveal from "@/components/yodaara/Reveal";
import { SectionHeading } from "@/components/yodaara/ui";
import { signsPage } from "@/lib/yodaara/content";
import BookLink from "@/components/yodaara/BookLink";

export const metadata: Metadata = {
  title: "Signs & Screening · Yodaara",
  description:
    "The things you've been quietly keeping track of, organized by age. These signs don't confirm autism, they're often the reason parents start looking for answers.",
};

export default function SignsPage() {
  return (
    <>
      <section className="relative overflow-hidden bg-cream pt-[74px]">
        <div className="pointer-events-none absolute -right-32 -top-16 h-[460px] w-[460px] rounded-full bg-peach/50 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 pb-20 pt-12 sm:px-8 lg:grid-cols-[1.1fr_0.9fr] lg:px-12 lg:pb-24 lg:pt-16">
          <div>
            <SectionHeading eyebrow="Signs & Screening" title={signsPage.headline}>
              {signsPage.intro}
            </SectionHeading>
          </div>
          <Reveal effect="clip" delay={120}>
            <div className="img-zoom relative aspect-[5/4] overflow-hidden rounded-[2rem] shadow-lift">
              <Image
                src="/yodaara/images/signs.jpg"
                alt="A young child smiling confidently outdoors by a lake"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 45vw"
                className="object-cover"
              />
            </div>
          </Reveal>
        </div>
      </section>

      {/* ages */}
      <section className="mx-auto max-w-5xl px-5 py-20 sm:px-8 lg:py-24">
        <div className="flex flex-col gap-5">
          {signsPage.ages.map((row, i) => (
            <Reveal key={row.age} effect="left" delay={i * 110}>
              <div className="group grid gap-4 rounded-3xl border border-line bg-paper p-7 transition-all duration-[400ms] hover:border-orange/40 hover:shadow-soft sm:grid-cols-[minmax(0,220px)_1fr] sm:items-center sm:p-9">
                <div className="flex items-center gap-4">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-apricot text-[18px] font-semibold text-accentink transition-colors duration-[400ms] group-hover:bg-orange group-hover:text-cream">
                    {i + 1}
                  </span>
                  <h3 className="t-title">
                    {row.age}
                  </h3>
                </div>
                <p className="t-body">{row.notice}</p>
              </div>
            </Reveal>
          ))}
        </div>

        {/* bridge to action */}
        <Reveal effect="scale" delay={100}>
          <div className="yd-light yd-white mt-10 rounded-[2rem] bg-orange p-9 text-center text-cream sm:p-12">
            <p className="mx-auto max-w-2xl t-h3">
              {signsPage.bridge}
            </p>
            <div className="mt-7 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <BookLink item="screening" className="ybtn ybtn-light">
                Book a screening call
              </BookLink>
              <Link
                href="/yodaara/frat"
                className="ybtn border border-cream/40 text-cream hover:bg-cream/10"
              >
                Learn about the FRAT test
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
