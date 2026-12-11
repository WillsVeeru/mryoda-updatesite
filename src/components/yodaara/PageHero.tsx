import Image from "next/image";
import type { ReactNode } from "react";
import Reveal from "./Reveal";
import { Eyebrow } from "./ui";

export default function PageHero({
  eyebrow,
  title,
  subtitle,
  image,
  imageAlt,
  children,
}: {
  eyebrow?: string;
  title: ReactNode;
  subtitle?: ReactNode;
  image: string;
  imageAlt: string;
  children?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden bg-cream pt-[96px]">
      {/* soft decorative wash */}
      <div className="pointer-events-none absolute -right-40 -top-24 h-[520px] w-[520px] rounded-full bg-peach/50 blur-3xl" />
      <div className="pointer-events-none absolute -left-32 top-40 h-[380px] w-[380px] rounded-full bg-apricot blur-3xl" />

      <div className="site-container relative grid items-center gap-12 pb-16 pt-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14 lg:pb-24 lg:pt-16">
        <div className="flex flex-col gap-6">
          {eyebrow && (
            <Reveal effect="fade">
              <Eyebrow>{eyebrow}</Eyebrow>
            </Reveal>
          )}
          <Reveal effect="up" delay={80}>
            <h1 className="t-h1 font-56 max-[600px]:font-40">
              {title}
            </h1>
          </Reveal>
          {subtitle && (
            <Reveal effect="up" delay={160}>
              <p className="max-w-xl t-lead">
                {subtitle}
              </p>
            </Reveal>
          )}
          {children && (
            <Reveal effect="up" delay={240}>
              <div className="flex flex-col gap-4 pt-1 sm:flex-row sm:items-center">
                {children}
              </div>
            </Reveal>
          )}
        </div>

        <Reveal effect="clip" delay={120}>
          <div className="img-zoom relative aspect-[4/5] overflow-hidden rounded-[2rem] shadow-lift sm:aspect-[5/5] lg:aspect-[4/5]">
            <Image
              src={image}
              alt={imageAlt}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 45vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/25 via-transparent to-transparent" />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
