"use client";

import { useCallback, useEffect, useRef, useSyncExternalStore, type CSSProperties, type ReactNode, type RefObject } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import { Wrap } from "../Shared";
import { ArrowRight } from "../ui";
import { StreamlineSvg, type StreamlineIcon } from "./TestPackages";
import metricIcons from "@/lib/generated/usa-card-metric-icons.json";
import accountIcons from "@/lib/generated/account-icons.json";

/* ---------- Why blood and genes together ----------
   Joey's replacement for the "Why one test was never going to be enough" merge animation (WhatsApp,
   2026-10-12, copy and one reference image; built 2026-10-14). Both regions (the home page is shared).
   The story reads left to right: a timeline (inherited risk, early biological change, symptoms) over a
   soft minimal 3D picture of the two streams, genes in sage and blood in dusty rose, made of matte beads
   and meeting in one pearl, "A clearer picture, together.", then the closing card.
   The picture (14 Oct, third direction after the drawn SVG streams read as the Indian flag and then as
   too vibrant): Nano Banana Pro, "sphere streams", picked from three soft 3D renders; source and the
   other two in MrYoda/Website/03_Research/Blood genes 3D - 2026-10-14. Its edges are feathered into the
   section's warm cream: the render's background vignette was flattened to the section colour
   (option-3-sphere-streams-flat.png), and the frame's edges fade out.
   Motion (14 Oct, "need video render instead"): the picture is a 10 s seamless loop rendered from the
   still with Kling 3.0 Pro (start frame = end frame, locked camera; 17.5 credits), cropped back to the
   still's 21:9 band, muted, inline and paused off screen. On one clock that only runs while the section is
   on screen, every 8 s a marker rides the timeline from the first stage to the pearl and lights each stage
   as it passes (phones: down the list), and the pearl glows and ripples as it arrives. The server render
   and reduced motion show the still picture.
   Icons: the Streamline Flex Line glyphs the home page already carries (Dna and Water Drop from the card
   metrics; Heart Rate and Warning from the account set); the sprout is drawn on the same 14-unit grid
   because the plan cannot download new Flex icons. */

const ICONS = metricIcons as Record<string, StreamlineIcon>;
const ACCOUNT = accountIcons as Record<string, StreamlineIcon>;
const DNA = ICONS["Genes"];
const DROP = ICONS["Blood tests"];
const PULSE = ACCOUNT["heart"];
const WARNING = ACCOUNT["warning"];
const SPROUT = {
  viewBox: "0 0 14 14",
  body: '<g><path d="M7 13V7.4"/><path d="M7 8.9C7 6.6 5.3 4.9 3 4.9 3 7.2 4.7 8.9 7 8.9Z"/><path d="M7 7.4C7 4.8 8.9 2.9 11.5 2.9 11.5 5.5 9.6 7.4 7 7.4Z"/></g>',
} as StreamlineIcon;

/* ---- colours: sage and dusty rose, matching the picture (text keeps the site's accent green) ---- */
type Tint = { bg: string; fg: string };
const GENES_TINT: Tint = { bg: "#e9f2eb", fg: "#3f7a4c" };
const BLOOD_TINT: Tint = { bg: "#f6e9ed", fg: "#9a4a62" };
const CHANGE_TINT: Tint = { bg: "#f3ece3", fg: "#8a6440" };
const GENES_INK = "#3f7a4c";
const BLOOD_INK = "#8e4259";
const GLOW = "#7FB08A";
const SECTION_BG = "#f6f3ed"; // the loop's own background

/* ---- the picture: 3168 x 1344; where things sit in it, as fractions of its width and height ---- */
const IMG_RATIO = 3168 / 1344;
const PEARL = { x: 0.622, y: 0.5 };
/* ---- the clock's choreography ---- */
const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const easeInOut = (t: number) => 0.5 - 0.5 * Math.cos(Math.PI * clamp01(t));
const easeOut = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);
const PULSE_AT = 2; // s after entry, the first light
const CYCLE = 8; // one light every cycle
const TRAVEL = 5.2; // its run from the left edge to the pearl
const RIPPLE = 1.9;
const LIGHT_FROM = 0.02;
const LIGHT_TO = PEARL.x - 0.012;
const lightX = (p: number) => LIGHT_FROM + (LIGHT_TO - LIGHT_FROM) * easeInOut(p);
/* the timeline runs over the streams' part of the picture (0 to the pearl); each stage's point on it */
const TIMELINE_SPAN = PEARL.x;
const STAGE_X = [0, 1, 2].map((k) => (k * TIMELINE_SPAN) / 3 + 0.029);
function pulseAt(t: number) {
  const since = t - PULSE_AT;
  if (since < 0) return { p: -1, ripple: -1 };
  const inCycle = since % CYCLE;
  return { p: inCycle <= TRAVEL ? inCycle / TRAVEL : -1, ripple: inCycle > TRAVEL && inCycle < TRAVEL + RIPPLE ? (inCycle - TRAVEL) / RIPPLE : -1 };
}

type Tick = (t: number, dt: number) => void;
type Register = (fn: Tick) => () => void;

const CSS = `
.bg-fade{transition:opacity .7s ease var(--d,0s),transform .8s cubic-bezier(.22,.7,.3,1) var(--d,0s)}
.bg-pic{transition:opacity 1.4s ease var(--d,0s),transform 1.8s cubic-bezier(.22,.7,.3,1) var(--d,0s)}
.bg-pop{transform-box:fill-box;transform-origin:center;transition:opacity .4s ease var(--d,0s),transform .6s cubic-bezier(.34,1.56,.64,1) var(--d,0s)}
.bg-axis{transform-origin:left center;transition:transform 1.2s cubic-bezier(.22,.7,.3,1) var(--d,0s)}
[data-bg=wait] .bg-fade{opacity:0;transform:translateY(14px)}
[data-bg=wait] .bg-pic{opacity:0;transform:scale(1.025)}
[data-bg=wait] .bg-axis{transform:scaleX(0)}
[data-bg=wait] .bg-pop{opacity:0;transform:scale(.4)}
.bg-stage-dot,.bg-stage-icon{transition:background-color .45s ease,box-shadow .45s ease,transform .45s cubic-bezier(.34,1.56,.64,1),border-color .45s ease}
[data-on="1"] .bg-stage-dot{background:var(--c);border-color:var(--c);box-shadow:0 0 0 5px color-mix(in srgb,var(--c) 18%,transparent)}
[data-on="1"] .bg-stage-icon{transform:scale(1.07);box-shadow:0 0 0 6px color-mix(in srgb,var(--c) 12%,transparent)}
.bg-marker{transition:opacity .4s ease}
.bg-feather{-webkit-mask-image:linear-gradient(to right,transparent,#000 10%,#000 90%,transparent),linear-gradient(to bottom,transparent,#000 8%,#000 92%,transparent);-webkit-mask-composite:source-in;mask-image:linear-gradient(to right,transparent,#000 10%,#000 90%,transparent),linear-gradient(to bottom,transparent,#000 8%,#000 92%,transparent);mask-composite:intersect}
@media (prefers-reduced-motion:reduce){.bg-fade,.bg-pic,.bg-axis,.bg-pop,.bg-stage-dot,.bg-stage-icon{transition:none}}
`;

const delay = (s: number) => ({ "--d": `${s}s` }) as CSSProperties;
const subscribeNever = () => () => {};
const pct = (n: number) => `${(n * 100).toFixed(3)}%`;

const Green = ({ children, strong = false }: { children: ReactNode; strong?: boolean }) => (
  <span className={`text-accentink ${strong ? "font-semibold" : ""}`}>{children}</span>
);

function IconDisc({ icon, tint, size = "h-11 w-11", glyph = "h-5 w-5", className = "" }: { icon: StreamlineIcon; tint: Tint; size?: string; glyph?: string; className?: string }) {
  return (
    <span className={`grid shrink-0 place-items-center rounded-full ${size} ${className}`} style={{ backgroundColor: tint.bg, color: tint.fg }}>
      <StreamlineSvg icon={icon} className={glyph} strokeWidth={1.7} />
    </span>
  );
}

/* the picture: the 10 s Kling loop of the render (muted, inline, paused off screen), its still for
   reduced motion and the server render. `crop` is how much of its width shows, from the left (phones crop
   the empty right side away); the pearl's glow and ripple are placed in the picture's own fractions and
   keep time with the timeline's marker */
function Picture({ live, register, onScreen, crop = 1, className = "" }: { live: boolean; register: Register; onScreen: boolean; crop?: number; className?: string }) {
  const frame = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  /* only the copy that is displayed (desktop or phone layout) plays, and only while on screen */
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    const sync = () => {
      if (onScreen && v.offsetParent !== null) v.play().catch(() => {});
      else v.pause();
    };
    sync();
    window.addEventListener("resize", sync);
    return () => window.removeEventListener("resize", sync);
  }, [onScreen, live]);
  useEffect(() => {
    const root = frame.current;
    if (!live || !root) return;
    const glow = root.querySelector<HTMLElement>("[data-glow]");
    const ripple = root.querySelector<HTMLElement>("[data-ripple]");
    return register((t) => {
      const { ripple: rp } = pulseAt(t);
      const arrive = rp >= 0 ? Math.sin(Math.PI * Math.min(1, rp * 1.6)) : 0;
      if (glow) {
        glow.style.opacity = (0.3 + 0.08 * Math.sin(t * 1.1) + 0.5 * arrive).toFixed(3);
        glow.style.transform = `translate(-50%, -50%) scale(${(1 + 0.25 * arrive).toFixed(3)})`;
      }
      if (ripple) {
        ripple.style.opacity = rp >= 0 ? (0.5 * (1 - rp)).toFixed(3) : "0";
        ripple.style.transform = `translate(-50%, -50%) scale(${(1 + 2.2 * easeOut(Math.max(0, rp))).toFixed(3)})`;
      }
    });
  }, [live, register]);

  const media = { className: "absolute left-0 top-0 h-full max-w-none object-cover", style: { width: pct(1 / crop) } };
  return (
    <div ref={frame} className={`relative ${className}`} style={{ aspectRatio: (IMG_RATIO * crop).toFixed(4) }}>
      <div className="bg-pic bg-feather absolute inset-0 overflow-hidden" style={delay(0.15)}>
        {live ? (
          <video ref={video} {...media} muted loop playsInline preload="metadata" poster="/home/blood-genes-3d-poster.webp" aria-hidden="true">
            <source src="/home/blood-genes-3d.webm" type="video/webm" />
            <source src="/home/blood-genes-3d.mp4" type="video/mp4" />
          </video>
        ) : (
          /* eslint-disable-next-line @next/next/no-img-element -- static export; three widths through srcset */
          <img
            src="/home/blood-genes-3d-1600.webp"
            srcSet="/home/blood-genes-3d-1000.webp 1000w, /home/blood-genes-3d-1600.webp 1600w, /home/blood-genes-3d-2400.webp 2400w"
            sizes="(min-width: 1024px) 1300px, 160vw"
            alt=""
            width={3168}
            height={1344}
            loading="lazy"
            decoding="async"
            {...media}
          />
        )}
        {/* the pearl's glow and ripple */}
        <span
          data-glow
          aria-hidden
          className="pointer-events-none absolute h-[34%] w-[16%] rounded-full mix-blend-screen"
          style={{ left: pct(PEARL.x / crop), top: pct(PEARL.y), opacity: 0.3, transform: "translate(-50%, -50%)", background: "radial-gradient(closest-side, rgba(255,250,246,.95), rgba(255,240,236,.45) 50%, transparent)" }}
        />
        <span
          data-ripple
          aria-hidden
          className="pointer-events-none absolute aspect-square w-[7.5%] rounded-full border opacity-0"
          style={{ left: pct(PEARL.x / crop), top: pct(PEARL.y), transform: "translate(-50%, -50%)", borderColor: GLOW }}
        />
      </div>
    </div>
  );
}

/* the timeline's stages light up as the light passes them; desktop rows and phone list share this */
function useStages(live: boolean, register: Register, root: RefObject<HTMLElement | null>, marker: (x: number, el: HTMLElement) => void) {
  useEffect(() => {
    const el = root.current;
    if (!live || !el) return;
    const stages = Array.from(el.querySelectorAll<HTMLElement>("[data-stage]"));
    const dot = el.querySelector<HTMLElement>("[data-marker]");
    let last = "";
    return register((t) => {
      const { p } = pulseAt(t);
      const x = p >= 0 ? lightX(p) : -1;
      const on = STAGE_X.map((sx) => (x >= sx - 0.004 ? "1" : "0")).join("");
      if (on !== last) {
        stages.forEach((s, i) => (s.dataset.on = on[i]));
        last = on;
      }
      if (dot) {
        dot.style.opacity = p >= 0 ? "1" : "0";
        if (p >= 0) marker(x, dot);
      }
    });
  }, [live, register, root, marker]);
}

export function BloodGenesSection() {
  const reduce = useReducedMotion();
  const mounted = useSyncExternalStore(subscribeNever, () => true, () => false);
  const live = mounted && reduce === false;
  const stage = useRef<HTMLDivElement>(null);
  const desk = useRef<HTMLDivElement>(null);
  const phone = useRef<HTMLDivElement>(null);
  const entered = useInView(stage, { once: true, amount: 0.3 });
  const onScreen = useInView(stage, { amount: 0.05 });
  const state = !live ? "static" : entered ? "run" : "wait";

  /* one clock for the whole section: it only advances while the section is on screen */
  const ticks = useRef(new Set<Tick>());
  const clock = useRef(0);
  const register = useCallback<Register>((fn) => {
    ticks.current.add(fn);
    return () => ticks.current.delete(fn);
  }, []);
  useEffect(() => {
    if (state !== "run" || !onScreen) return;
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      clock.current += dt;
      ticks.current.forEach((fn) => fn(clock.current, dt));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [state, onScreen]);

  /* desktop: the timeline box is the picture's streams part (0 to the pearl), so the light's share of
     the picture's width is rescaled to that box */
  const deskMarker = useCallback((x: number, el: HTMLElement) => {
    el.style.left = pct(x / TIMELINE_SPAN);
  }, []);
  /* phones: the marker runs down the list's line, reaching each icon as its stage lights (the line
     starts at the first icon's centre, so an item's offsetTop is its icon's place on the line) */
  const phoneMarker = useCallback((x: number, el: HTMLElement) => {
    const items = el.parentElement?.parentElement?.querySelectorAll<HTMLElement>("[data-stage]");
    if (!items || items.length < 3) return;
    const at = Array.from(items, (li) => li.offsetTop);
    const k = x < STAGE_X[1] ? 0 : x < STAGE_X[2] ? 1 : 2;
    const top = k < 2 ? at[k] + clamp01((x - STAGE_X[k]) / (STAGE_X[k + 1] - STAGE_X[k])) * (at[k + 1] - at[k]) : at[2];
    el.style.top = `${Math.round(top)}px`;
  }, []);
  /* the list's line ends on the last icon's centre, whatever the text above it wraps to */
  useEffect(() => {
    const list = phone.current?.querySelector<HTMLElement>("ol");
    const line = phone.current?.querySelector<HTMLElement>("[data-line]");
    if (!list || !line) return;
    const fit = () => {
      const items = list.querySelectorAll<HTMLElement>("[data-stage]");
      line.style.height = `${items[items.length - 1].offsetTop}px`;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(list);
    return () => ro.disconnect();
  }, []);
  useStages(live, register, desk, deskMarker);
  useStages(live, register, phone, phoneMarker);

  const timeline = [
    { icon: SPROUT, title: "Inherited risk", body: ["The risk is in your genes from day one."], tint: GENES_TINT },
    { icon: PULSE, title: "Early biological change", body: ["Your body starts to change.", "You may still feel fine."], tint: CHANGE_TINT },
    { icon: WARNING, title: "Symptoms", body: ["Many people discover a problem only after symptoms appear."], tint: BLOOD_TINT },
  ];
  const labels = [
    { key: "genes", icon: DNA, name: "Genes", body: "Your baseline genetic risk.", tint: GENES_TINT, ink: GENES_INK, top: "16%" },
    { key: "blood", icon: DROP, name: "Blood", body: "Measurable changes happening now.", tint: BLOOD_TINT, ink: BLOOD_INK, top: "80%" },
  ];
  const markerStyle: CSSProperties = { backgroundColor: GLOW, boxShadow: `0 0 0 4px color-mix(in srgb, ${GLOW} 22%, transparent), 0 0 14px 4px color-mix(in srgb, ${GLOW} 35%, transparent)` };

  return (
    <section
      className="relative overflow-x-clip py-[var(--section-y)] text-ink [font-family:var(--font-poppins),sans-serif]"
      style={{ backgroundColor: SECTION_BG }}
      aria-labelledby="blood-genes-h"
      data-bg={state}
    >
      <style>{CSS}</style>
      <Wrap className="relative">
        <p className="t-eyebrow">Why blood and genes together</p>
        <h2 id="blood-genes-h" className="mt-4 t-h2 text-balance">
          Genes show the <Green strong>risk.</Green>
          <br />
          Blood shows if <Green>it</Green> has <Green strong>started.</Green>
        </h2>
        <p className="mt-4 t-lead text-ink-3">Each test reveals a different part of your health story.</p>

        <div ref={stage} className="mt-[var(--head-gap)]">
          {/* ---- desktop: the timeline over the streams' part of the picture ---- */}
          <div ref={desk} className="max-lg:hidden">
            <div className="relative" style={{ width: pct(TIMELINE_SPAN) }}>
              <ol className="grid grid-cols-3">
                {timeline.map((t, i) => (
                  <li key={t.title} data-stage data-on="0" className={`relative flex flex-col pl-4 pr-3 ${i > 0 ? "border-l border-dashed border-[#123527]/[.14]" : ""}`} style={{ "--c": t.tint.fg } as CSSProperties}>
                    <div className="bg-fade flex flex-1 gap-3" style={delay(0.1 + i * 0.12)}>
                      <IconDisc icon={t.icon} tint={t.tint} className="bg-stage-icon" />
                      <div>
                        <p className="text-[15px] font-semibold leading-snug text-ink">{t.title}</p>
                        <p className="mt-1 text-[14px] leading-[1.5] text-ink-3">
                          {t.body.map((line, j) => (
                            <span key={j} className="block">{line}</span>
                          ))}
                        </p>
                      </div>
                    </div>
                    {/* this stage's point on the axis, under its icon */}
                    <span className="relative mt-5 h-5">
                      <span className="bg-pop absolute left-[18px] top-1/2 z-[1] block h-[9px] w-[9px] -translate-y-1/2" style={delay(0.5 + i * 0.18)}>
                        <span className="bg-stage-dot block h-full w-full rounded-full border-[1.5px]" style={{ borderColor: t.tint.fg, backgroundColor: SECTION_BG }} />
                      </span>
                    </span>
                  </li>
                ))}
              </ol>
              {/* the axis: from the first point on to the pearl, ending in an arrow */}
              <span aria-hidden className="bg-axis pointer-events-none absolute bottom-[8.5px] left-[38px] right-0 block h-px bg-[#123527]/25" style={delay(0.3)}>
                <span className="absolute -right-px -top-[3.5px] h-2 w-2 rotate-45 border-r border-t border-[#123527]/40" />
              </span>
              {/* the light's marker on the axis */}
              <span aria-hidden data-marker className="bg-marker pointer-events-none absolute bottom-[9px] z-[2] block h-[7px] w-[7px] -translate-x-1/2 translate-y-1/2 rounded-full opacity-0" style={markerStyle} />
            </div>

            <div className="relative mt-2">
              <Picture live={live} register={register} onScreen={onScreen} />
              {labels.map((l, i) => (
                <div
                  key={l.key}
                  className="bg-fade absolute left-0 flex w-[21%] -translate-y-1/2 items-center gap-3.5 rounded-[26px] bg-white/80 px-4 py-3.5 shadow-[0_14px_34px_-26px_rgba(10,23,18,.35)] backdrop-blur-[6px]"
                  style={{ top: l.top, ...delay(0.4 + i * 0.15) }}
                >
                  <IconDisc icon={l.icon} tint={l.tint} size="h-12 w-12" glyph="h-6 w-6" />
                  <div className="min-w-0">
                    <p className="text-[13px] font-semibold uppercase tracking-[.14em]" style={{ color: l.ink }}>{l.name}</p>
                    <p className="mt-1 text-[14px] leading-[1.45] text-ink-3">{l.body}</p>
                  </div>
                </div>
              ))}
              <p
                className="bg-fade absolute top-1/2 -translate-y-1/2 border-l-2 border-accentink/60 pl-5 text-[clamp(22px,2.2vw,32px)] font-medium leading-[1.2] text-accentink"
                style={{ left: pct(PEARL.x + 0.075), ...delay(1.4) }}
              >
                A clearer picture,
                <br />
                together.
              </p>
            </div>
          </div>

          {/* ---- phones and tablets: the timeline as a list, then the picture with its labels ---- */}
          <div ref={phone} className="lg:hidden">
            <div className="relative">
              <ol className="relative flex flex-col gap-6">
                {timeline.map((t, i) => (
                  <li key={t.title} data-stage data-on="0" className="bg-fade relative flex gap-4" style={{ "--c": t.tint.fg, ...delay(0.1 + i * 0.12) } as CSSProperties}>
                    <IconDisc icon={t.icon} tint={t.tint} className="bg-stage-icon relative z-[1]" />
                    <div className="pt-0.5">
                      <p className="text-[15px] font-semibold leading-snug text-ink">{t.title}</p>
                      <p className="mt-1 text-[14px] leading-[1.5] text-ink-3">
                        {t.body.map((line, j) => (
                          <span key={j} className="block">{line}</span>
                        ))}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
              {/* the list's line, from the first icon to the last, and the light's marker on it */}
              <span aria-hidden data-line className="pointer-events-none absolute bottom-[22px] left-[21px] top-[22px] w-px bg-[#123527]/15">
                <span data-marker className="bg-marker absolute left-1/2 z-[2] block h-[7px] w-[7px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-0" style={markerStyle} />
              </span>
            </div>
            <div className="mt-10 grid grid-cols-2 gap-3">
              {labels.map((l, i) => (
                <div key={l.key} className="bg-fade flex items-start gap-3 rounded-[20px] bg-white px-3.5 py-3" style={delay(0.3 + i * 0.12)}>
                  <IconDisc icon={l.icon} tint={l.tint} size="h-10 w-10" glyph="h-5 w-5" />
                  <div className="min-w-0">
                    <p className="text-[12px] font-semibold uppercase tracking-[.14em]" style={{ color: l.ink }}>{l.name}</p>
                    <p className="mt-1 text-[13px] leading-[1.4] text-ink-3">{l.body}</p>
                  </div>
                </div>
              ))}
            </div>
            <Picture live={live} register={register} onScreen={onScreen} crop={0.76} className="-mx-[var(--gutter)] mt-4" />
            <p className="bg-fade mt-2 text-right text-[20px] font-medium leading-[1.25] text-accentink" style={delay(1.4)}>
              A clearer picture, together.
            </p>
          </div>
        </div>

        {/* ---- closing ---- */}
        <div className="bg-fade mt-[var(--head-gap)] grid items-center gap-6 rounded-[24px] bg-white p-[var(--card-pad)] shadow-[0_18px_44px_-34px_rgba(10,23,18,.3)] lg:grid-cols-[auto_1px_minmax(0,1fr)_1px_auto] lg:gap-10" style={delay(0.2)}>
          <div aria-hidden className="flex">
            <IconDisc icon={DNA} tint={GENES_TINT} className="ring-4 ring-white" size="h-16 w-16" glyph="h-7 w-7" />
            <IconDisc icon={DROP} tint={BLOOD_TINT} className="-ml-4 ring-4 ring-white" size="h-16 w-16" glyph="h-7 w-7" />
          </div>
          <span aria-hidden className="h-16 w-px bg-[#123527]/[.12] max-lg:hidden" />
          <p className="text-[clamp(20px,2vw,28px)] font-medium leading-[1.3] text-ink">
            One test shows <Green>what could happen.</Green>
            <br />
            The other helps reveal <Green>what is happening.</Green>
          </p>
          <span aria-hidden className="h-16 w-px bg-[#123527]/[.12] max-lg:hidden" />
          <a
            href="#what-we-test"
            className="group inline-flex items-center justify-center gap-2 rounded-full bg-accentink px-7 py-4 text-[15px] font-medium leading-none text-white transition-colors hover:bg-[#065a18] max-lg:w-full"
          >
            Explore our testing
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-[3px]" />
          </a>
        </div>
      </Wrap>
    </section>
  );
}
