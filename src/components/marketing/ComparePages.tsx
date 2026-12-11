"use client";

import Reveal from "./Reveal";
import { Wrap, Section, SectionHead, Label } from "./Shared";
import { ArrowRight, Check } from "./ui";

/* ============================================================
   Compare pages (/compare/*): factual, respectful comparisons.
   Two exports: MrYodaVsQuest and AtHomeOptions. Copy stays
   short and neutral; competitors are described, not knocked.
   ============================================================ */

/* ---------- shared: light hero head for a compare page ---------- */
function CompareHero({ title, intro }: { title: string; intro: string }) {
  return (
    <Reveal className="max-w-[780px]">
      <Label>Compare</Label>
      <h1 className="mt-[18px] font-48 font-semibold leading-[1.08] tracking-[-.03em] max-[600px]:font-36">{title}</h1>
      <p className="mt-6 max-w-[680px] font-18 leading-[1.6] tracking-[-.012em] text-muted">{intro}</p>
    </Reveal>
  );
}

/* ---------- shared: pill link styled like the primary button ---------- */
function PillLink({ href, children, light = false }: { href: string; children: React.ReactNode; light?: boolean }) {
  const tone = light
    ? "bg-white text-ink hover:bg-[#eef0ec]"
    : "bg-emerald text-white hover:bg-[#124a35]";
  return (
    <a
      href={href}
      className={`group inline-flex items-center gap-2.5 rounded-full px-7 py-[15px] font-16 font-semibold tracking-[-.01em] transition-colors ${tone}`}
    >
      {children}
      <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-[3px]" />
    </a>
  );
}

/* ============================================================
   Page 1: Mr Yoda vs. Quest Diagnostics
   ============================================================ */

const QUEST_ROWS: readonly [string, string, string][] = [
  ["Home draw", "Yes, phlebotomist to your door", "Limited, via third parties"],
  ["Referral", "Not needed", "Depends on test and insurance"],
  ["Insurance", "Self-pay, transparent pricing", "Varies by plan and location"],
  ["Results", "App, AI-powered plain English", "Online portal, standard format"],
  ["Turnaround", "24-48 hours", "1-7 days"],
  ["Pricing", "Shown before checkout", "Varies"],
];

const FIT_CARDS: readonly { title: string; body: string }[] = [
  {
    title: "When Quest fits",
    body: "Your doctor has already ordered tests, your insurance covers them, and a patient service center is close by. Quest runs one of the most trusted lab operations in the country.",
  },
  {
    title: "When Mr Yoda fits",
    body: "You want to choose your own panels, have the draw done at home, and read results in plain English within a day or two, with the price known before you pay.",
  },
];

export function MrYodaVsQuest() {
  return (
    <>
      <Section>
        <Wrap>
          <CompareHero
            title="Mr Yoda vs. Quest Diagnostics: how they compare"
            intro="Quest is the largest lab network in the US. Mr Yoda is built for people who want lab-grade testing without the referral, the waiting room, or the confusing report."
          />

          {/* comparison table: scrolls sideways on small screens */}
          <Reveal delay={80} className="mt-14 max-[600px]:mt-10">
            <div className="overflow-hidden rounded-[24px] border border-hair-strong bg-white shadow-[0_30px_70px_-45px_rgba(13,56,43,.5)]">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] border-collapse text-left">
                  <thead>
                    <tr className="bg-card-2">
                      <th scope="col" className="px-7 py-5 font-13 font-semibold uppercase tracking-[.12em] text-muted max-[600px]:px-5">
                        Feature
                      </th>
                      <th scope="col" className="px-7 py-5 font-13 font-semibold uppercase tracking-[.12em] text-accentink max-[600px]:px-5">
                        Mr Yoda
                      </th>
                      <th scope="col" className="px-7 py-5 font-13 font-semibold uppercase tracking-[.12em] text-muted max-[600px]:px-5">
                        Quest Diagnostics
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {QUEST_ROWS.map(([feature, yoda, quest]) => (
                      <tr key={feature} className="border-t border-hair-strong">
                        <th scope="row" className="w-[22%] px-7 py-5 align-top font-15 font-semibold tracking-[-.01em] max-[600px]:px-5">
                          {feature}
                        </th>
                        <td className="w-[39%] bg-[#0A7A26]/[.04] px-7 py-5 align-top max-[600px]:px-5">
                          <span className="flex items-start gap-2.5 font-15 leading-[1.5] tracking-[-.01em] text-ink">
                            <Check className="mt-[3px] h-[17px] w-[17px] shrink-0 text-accentink" />
                            {yoda}
                          </span>
                        </td>
                        <td className="w-[39%] px-7 py-5 align-top font-15 leading-[1.5] tracking-[-.01em] text-muted max-[600px]:px-5">
                          {quest}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <p className="mt-5 font-13 leading-[1.6] text-muted">
              Based on publicly available information. Quest offerings vary by test, plan, and location.
            </p>
          </Reveal>
        </Wrap>
      </Section>

      {/* the honest read: both can be the right choice */}
      <Section tint line>
        <Wrap>
          <SectionHead eyebrow="The honest read" title="Both can serve you well">
            This is not a question of good lab versus bad lab. It is a question of how you want to test.
          </SectionHead>
          <div className="grid grid-cols-2 gap-6 max-[900px]:grid-cols-1">
            {FIT_CARDS.map((c, i) => (
              <Reveal key={c.title} delay={i * 90}>
                <div className="h-full rounded-[24px] border border-hair-strong bg-white p-9 max-[600px]:p-6">
                  <h3 className="font-22 font-semibold tracking-[-.02em]">{c.title}</h3>
                  <p className="mt-4 font-16 leading-[1.6] tracking-[-.01em] text-muted">{c.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </Wrap>
      </Section>

      {/* modest close */}
      <Section line>
        <Wrap>
          <Reveal className="mx-auto max-w-[640px] text-center">
            <h2 className="font-36 font-semibold tracking-[-.025em]">If a home draw sounds right, start here</h2>
            <p className="mt-5 font-17 leading-[1.6] text-muted">
              Every panel shows its price, markers, and turnaround before checkout. No referral needed.
            </p>
            <div className="mt-8 flex justify-center">
              <PillLink href="/shop-tests">Browse tests</PillLink>
            </div>
          </Reveal>
        </Wrap>
      </Section>
    </>
  );
}

/* ============================================================
   Page 2: At-home blood testing, three models compared
   ============================================================ */

interface ModelCard {
  name: string;
  desc: string;
  yoda?: boolean;
  rows: readonly [string, string][];
}

const MODELS: readonly ModelCard[] = [
  {
    name: "Mail-in finger-prick kits",
    desc: "A kit arrives by mail. You prick a finger, fill a card or small tube, and post it back to the lab.",
    rows: [
      ["Sample quality", "Capillary blood in small volumes. Results depend on a clean self-collection."],
      ["Panel breadth", "Best for focused panels. Some markers need more blood than a finger prick collects."],
      ["Speed", "Days in the mail before the lab starts. Results often take about a week."],
      ["Price transparency", "Usually clear. Kit prices are listed up front."],
    ],
  },
  {
    name: "Phlebotomist to your door",
    desc: "A trained phlebotomist comes to you and draws a standard venous sample, the same kind a hospital lab uses.",
    yoda: true,
    rows: [
      ["Sample quality", "Venous blood drawn by a professional. Lab-grade volume and stability."],
      ["Panel breadth", "Wide. Large panels and specialty markers from a single visit."],
      ["Speed", "The sample reaches the lab the same day. Mr Yoda results land in 24 to 48 hours."],
      ["Price transparency", "Mr Yoda shows the full price before checkout."],
    ],
  },
  {
    name: "Lab-visit networks",
    desc: "You order online or through a doctor, then visit a draw site where staff collect a venous sample.",
    rows: [
      ["Sample quality", "Venous blood, drawn on site. Lab-grade."],
      ["Panel breadth", "Wide, across large national test menus."],
      ["Speed", "Depends on appointment availability. Often several days end to end."],
      ["Price transparency", "Varies with insurance, plan, and location."],
    ],
  },
];

export function AtHomeOptions() {
  return (
    <>
      <Section>
        <Wrap>
          <CompareHero
            title="At-home blood testing: your options compared"
            intro="Several companies offer at-home blood testing, but they work differently. Some send kits. Some send phlebotomists. Some require memberships."
          />

          {/* the three models */}
          <div className="mt-14 grid grid-cols-3 gap-6 max-[1100px]:grid-cols-1 max-[600px]:mt-10">
            {MODELS.map((m, i) => (
              <Reveal key={m.name} delay={i * 90} className="h-full">
                <div
                  className={`flex h-full flex-col rounded-[28px] p-9 max-[600px]:p-6 ${
                    m.yoda
                      ? "bg-[linear-gradient(160deg,#123527_0%,#0A1F16_100%)] text-white shadow-[0_30px_70px_-45px_rgba(13,56,43,.5)]"
                      : "border border-hair-strong bg-white"
                  }`}
                >
                  {m.yoda && (
                    <span className="mb-5 inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 font-12 font-semibold uppercase tracking-[.14em] text-brand-bright">
                      <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-brand-bright" />
                      How Mr Yoda works
                    </span>
                  )}
                  <h2 className={`font-24 font-semibold tracking-[-.02em] ${m.yoda ? "text-white" : ""}`}>{m.name}</h2>
                  <p className={`mt-3 font-15 leading-[1.6] tracking-[-.01em] ${m.yoda ? "text-white/75" : "text-muted"}`}>{m.desc}</p>
                  <div className="mt-6">
                    {m.rows.map(([k, v]) => (
                      <div key={k} className={`border-t py-4 last:pb-0 ${m.yoda ? "border-white/12" : "border-hair-strong"}`}>
                        <div className={`font-12 font-semibold uppercase tracking-[.14em] ${m.yoda ? "text-brand-bright" : "text-accentink"}`}>
                          {k}
                        </div>
                        <p className={`mt-1.5 font-14 leading-[1.6] ${m.yoda ? "text-white/85" : "text-ink"}`}>{v}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={120}>
            <p className="mt-8 max-w-[720px] font-15 leading-[1.6] text-muted">
              All three models can produce reliable results. The right one comes down to what you are testing, how soon you
              want answers, and whether you would rather collect the sample yourself or have a professional do it.
            </p>
          </Reveal>
        </Wrap>
      </Section>

      {/* close: two clear next steps */}
      <Section tint line>
        <Wrap>
          <Reveal className="mx-auto max-w-[680px] text-center">
            <Label>Next step</Label>
            <h2 className="mt-[18px] font-40 max-[600px]:font-32">See the home draw model up close</h2>
            <p className="mt-5 font-17 leading-[1.6] text-muted">
              Walk through what happens from booking to results, or go straight to the panels.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <PillLink href="/how-it-works">How it works</PillLink>
              <a
                href="/shop-tests"
                className="group inline-flex items-center gap-2.5 rounded-full border border-hair-strong bg-white px-7 py-[15px] font-16 font-semibold tracking-[-.01em] text-ink transition-colors hover:border-brand/55 hover:bg-[#ecf7ee]"
              >
                Browse tests
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-[3px]" />
              </a>
            </div>
          </Reveal>
        </Wrap>
      </Section>
    </>
  );
}
