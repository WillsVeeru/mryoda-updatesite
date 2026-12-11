"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

type TeamMember = {
  name: string;
  role: string;
  img: string;
  body: string;
};

const CARD_TONES = [
  {
    shell: "bg-[#f4d7ba]",
    wash: "from-[#db7849]/20 via-transparent to-[#f7ead9]/60",
    index: "text-orange/18",
  },
  {
    shell: "bg-[#dce8e8]",
    wash: "from-[#4e8fae]/20 via-transparent to-[#f4eee3]/50",
    index: "text-[#36738f]/15",
  },
  {
    shell: "bg-[#173a50]",
    wash: "from-[#2e7391]/12 via-transparent to-[#f2c89f]/18",
    index: "text-cream/10",
  },
];

export default function TeamHorizontal({
  members,
}: {
  members: TeamMember[];
}) {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    ScrollTrigger.config({ ignoreMobileResize: true });
    const mm = gsap.matchMedia(section);

    mm.add(
      "(min-width: 1024px) and (min-height: 720px) and (prefers-reduced-motion: no-preference)",
      () => {
        const stage = section.querySelector<HTMLElement>(".team-stage");
        const viewport =
          section.querySelector<HTMLElement>(".team-rail-viewport");
        const track = section.querySelector<HTMLElement>(".team-rail-track");
        const progress =
          section.querySelector<HTMLElement>(".team-rail-progress");
        const current =
          section.querySelector<HTMLElement>(".team-rail-current");
        const backdrop =
          section.querySelector<HTMLElement>(".team-backdrop-word");
        const cards = gsap.utils.toArray<HTMLElement>(
          section.querySelectorAll(".team-member-card")
        );

        if (
          !stage ||
          !viewport ||
          !track ||
          !progress ||
          !current ||
          cards.length === 0
        ) {
          return;
        }

        const distance = () =>
          Math.max(0, track.scrollWidth - viewport.clientWidth);

        gsap.set(progress, {
          scaleX: 0,
          transformOrigin: "left center",
        });

        const rail = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: () =>
              `+=${Math.max(
                distance() * 1.08,
                window.innerHeight * 2.15
              )}`,
            pin: stage,
            pinSpacing: true,
            scrub: 1,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const active =
                Math.round(self.progress * (cards.length - 1)) + 1;
              current.textContent = String(active).padStart(2, "0");
              cards.forEach((card, index) => {
                card.dataset.active = String(index === active - 1);
              });
            },
          },
        })
          .to(track, { x: () => -distance(), duration: 1 }, 0)
          .to(progress, { scaleX: 1, duration: 1 }, 0);

        if (backdrop) {
          rail.to(backdrop, { xPercent: -18, duration: 1 }, 0);
        }

        cards.forEach((card, index) => {
          const image = card.querySelector<HTMLElement>(".team-card-image");
          const copy = card.querySelectorAll<HTMLElement>(
            ".team-card-copy > *"
          );

          if (image) {
            gsap.fromTo(
              image,
              {
                scale: 1.13,
                xPercent: index % 2 === 0 ? -3 : 3,
              },
              {
                scale: 1.025,
                xPercent: index % 2 === 0 ? 3 : -3,
                ease: "none",
                scrollTrigger: {
                  trigger: card,
                  containerAnimation: rail,
                  start: "left right",
                  end: "right left",
                  scrub: true,
                },
              }
            );
          }

          if (copy.length) {
            gsap.fromTo(
              copy,
              { x: 46, opacity: 0.28 },
              {
                x: 0,
                opacity: 1,
                stagger: 0.035,
                ease: "none",
                scrollTrigger: {
                  trigger: card,
                  containerAnimation: rail,
                  start: "left 92%",
                  end: "left 58%",
                  scrub: true,
                },
              }
            );
          }
        });

        let mounted = true;
        const refresh = () => {
          if (mounted) ScrollTrigger.refresh();
        };
        window.addEventListener("load", refresh);
        document.fonts.ready.then(refresh);

        return () => {
          mounted = false;
          window.removeEventListener("load", refresh);
        };
      }
    );

    mm.add(
      "(max-width: 1023px), (max-height: 719px), (prefers-reduced-motion: reduce)",
      () => {
        const viewport =
          section.querySelector<HTMLElement>(".team-rail-viewport");
        const progress =
          section.querySelector<HTMLElement>(".team-rail-progress");
        const current =
          section.querySelector<HTMLElement>(".team-rail-current");
        const cards = Array.from(
          section.querySelectorAll<HTMLElement>(".team-member-card")
        );

        if (!viewport || !progress || !current || cards.length === 0) return;

        let frame = 0;
        const updateRail = () => {
          frame = 0;
          const center = viewport.scrollLeft + viewport.clientWidth / 2;
          let active = 0;
          let nearest = Number.POSITIVE_INFINITY;

          cards.forEach((card, index) => {
            const cardCenter = card.offsetLeft + card.offsetWidth / 2;
            const delta = Math.abs(cardCenter - center);
            if (delta < nearest) {
              nearest = delta;
              active = index;
            }
          });
          cards.forEach((card, index) => {
            card.dataset.active = String(index === active);
          });

          const maxScroll = Math.max(
            1,
            viewport.scrollWidth - viewport.clientWidth
          );
          const railProgress = Math.min(
            1,
            Math.max(0, viewport.scrollLeft / maxScroll)
          );
          progress.style.transform = `scaleX(${railProgress})`;
          current.textContent = String(active + 1).padStart(2, "0");
        };

        const scheduleUpdate = () => {
          if (!frame) frame = requestAnimationFrame(updateRail);
        };

        if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          gsap.fromTo(
            cards,
            { y: 34, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.9,
              stagger: 0.1,
              ease: "power3.out",
              scrollTrigger: {
                trigger: viewport,
                start: "top 86%",
                once: true,
              },
            }
          );
        }

        updateRail();
        viewport.addEventListener("scroll", scheduleUpdate, { passive: true });
        window.addEventListener("resize", scheduleUpdate);

        return () => {
          viewport.removeEventListener("scroll", scheduleUpdate);
          window.removeEventListener("resize", scheduleUpdate);
          if (frame) cancelAnimationFrame(frame);
        };
      }
    );

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="team-horizontal-section yd-light relative overflow-hidden bg-ink text-cream"
      aria-labelledby="team-rail-title"
    >
      <div className="team-stage relative">
        <span
          aria-hidden
          className="team-backdrop-word pointer-events-none absolute left-[8vw] top-[14%] font-display text-[clamp(9rem,27vw,25rem)] font-semibold leading-none tracking-[-0.08em] text-cream/[0.025]"
        >
          PEOPLE
        </span>

        <div className="team-rail-heading site-container relative">
          <div>
            <p className="t-eyebrow">
              The people behind Yodaara
            </p>
            <h2
              id="team-rail-title"
              className="mt-3 max-w-[16ch] t-h2"
            >
              Different disciplines. One shared standard of care.
            </h2>
          </div>

          <div className="hidden items-end gap-2 font-display tabular-nums lg:flex">
            <span className="team-rail-current text-2xl font-medium text-accentink">01</span>
            <span className="pb-0.5 text-[14px] font-medium text-cream/75">
              / {String(members.length).padStart(2, "0")}
            </span>
          </div>
        </div>

        <div className="team-rail-viewport relative mt-8">
          <div className="team-rail-track">
            {members.map((member, index) => {
              const tone = CARD_TONES[index % CARD_TONES.length];
              return (
                <article
                  key={member.name}
                  data-active={String(index === 0)}
                  className="team-member-card group relative overflow-hidden rounded-[2rem] bg-paper text-ink shadow-[0_45px_120px_-58px_rgba(0,0,0,0.9)]"
                >
                  <div
                    className={`team-card-media relative min-h-[20rem] overflow-hidden ${tone.shell}`}
                  >
                    <Image
                      src={member.img}
                      alt={member.name}
                      fill
                      sizes="(max-width: 1023px) 88vw, 38vw"
                      className="team-card-image object-cover object-top"
                    />
                    <div
                      aria-hidden
                      className={`absolute inset-0 bg-gradient-to-tr ${tone.wash}`}
                    />
                    <span
                      aria-hidden
                      className={`absolute -bottom-[0.16em] right-3 font-display text-[clamp(7rem,14vw,13rem)] font-semibold leading-none tracking-[-0.08em] ${tone.index}`}
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>

                  <div className="team-card-copy relative flex flex-col justify-between p-6 sm:p-8 lg:p-10">
                    <div>
                      <div className="flex items-center justify-between gap-4">
                        <span className="t-eyebrow">
                          {member.role}
                        </span>
                        <span className="text-[13px] font-semibold tabular-nums text-ink-3">
                          {String(index + 1).padStart(2, "0")} /{" "}
                          {String(members.length).padStart(2, "0")}
                        </span>
                      </div>
                      <h3 className="mt-7 max-w-[520px] t-title-lg">
                        {member.name}
                      </h3>
                      <p className="mt-6 max-w-[34rem] t-body">
                        {member.body}
                      </p>
                    </div>

                    <div className="mt-9 flex items-center gap-4 border-t border-line pt-5">
                      <span className="h-px w-10 bg-orange" />
                      <span className="t-eyebrow text-ink-3">
                        Science · care · clarity
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        <div className="team-rail-footer site-container relative mt-7 flex items-center gap-5">
          <span className="t-eyebrow text-cream/80">
            Scroll to meet the team
          </span>
          <div className="h-px flex-1 overflow-hidden bg-cream/12">
            <span className="team-rail-progress block h-full origin-left scale-x-0 bg-orange" />
          </div>
          <span className="text-[13px] font-semibold text-cream/80">
            {String(members.length).padStart(2, "0")}
          </span>
        </div>
      </div>
    </section>
  );
}
