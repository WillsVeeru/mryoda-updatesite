"use client";

import Image from "next/image";
import IndiaDisclosure from "./IndiaDisclosure";

type Props = { eyebrow: string; headline: string; body: string; ages: { label: string; title: string; body: string }[]; steps: { title: string; body: string }[] };

/** Early development, presented in a natural reading flow. */
export default function IndiaEarlyStory({ eyebrow, headline, body, ages, steps }: Props) {
  return (
    <section className="yd-early-editorial" aria-labelledby="yd-early-heading">
      <div className="site-container">
        <div className="yd-early-layout">
          <div className="yd-early-media gs-fade">
            <Image
              src="/yodaara/images/india-early-family.webp"
              alt="A father watching his young child build with wooden blocks in warm window light"
              fill
              sizes="(min-width: 900px) 44vw, 100vw"
            />
          </div>
          <div className="yd-early-copy gs-fade">
            <p className="yd-section-eyebrow t-eyebrow">{eyebrow}</p>
            <h2 id="yd-early-heading" className="t-h2">{headline}</h2>
            <p className="t-lead">{body}</p>
            <div className="yd-age-notes">
              {ages.map(age => <IndiaDisclosure key={age.label} title={age.title} meta={age.label}><p>{age.body}</p></IndiaDisclosure>)}
            </div>
          </div>
        </div>
        <ol className="yd-early-steps gs-fade">
          {steps.map((step, i) => <li key={step.title}><span className="yd-number">{String(i + 1).padStart(2, "0")}</span><div><h3>{step.title}</h3><p>{step.body}</p></div></li>)}
        </ol>
      </div>
    </section>
  );
}
