"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import gsap from "gsap";
import type { BodyMarker } from "./MyHealthBodyModel";
import { ArrowRight } from "./ui";
import styles from "./MyHealthShowcase.module.css";

const BodyModel = dynamic(() => import("./MyHealthBodyModel").then((m) => m.MyHealthBodyModel), { ssr: false });
const DURATION = 3000;
const FEATURES = [
  { title: "Biological age", copy: "Your calendar says 38. Your body might say 34, or 42. Tracked with every report.", y: .76, x: 0, turn: -.24, zoom: 1.8 },
  { title: "Systems, mapped", copy: "11 systems, scored and explained, from a single view of your own body.", y: .69, x: .045, turn: .3, zoom: 2.1 },
  { title: "Longevity roadmap", copy: "One score out of 100, and exactly what's holding it back.", y: .57, x: 0, turn: -.1, zoom: 1 },
  { title: "Food, workout and medicines", copy: "Log a meal, a workout plan or a medicine by photo. Especially useful for tracking a parent's daily routine.", y: .48, x: .025, turn: .25, zoom: 1.7 },
  { title: "Family, together", copy: "Everyone's reports in one account, parents, spouse, children, no forwarded PDFs.", y: .7, x: -.035, turn: -.2, zoom: 1 },
  { title: "Talk to a doctor", copy: "Book a consultation with someone who already has your reports.", y: .88, x: 0, turn: .12, zoom: 2.3 },
] as const;

const USA_COPY = [
  { title: "Biological age", copy: "Your calendar says 38. Your body might say 34, or 42. Tracked over every test." },
  { title: "Systems, mapped", copy: "11 systems, scored and explained, from a single 3D view of your own body." },
  { title: "Longevity roadmap", copy: "One score out of 100, and exactly what's holding it back." },
  { title: "Food, move and meds", copy: "Log a meal, your calories or a medication by photo. See how it fits your biomarkers and your DNA." },
  { title: "Family, together", copy: "Everyone's results in one account. Switch profiles, not logins." },
  { title: "Talk to someone", copy: "Book a doctor or specialist who already has your results before the call starts." },
] as const;
const USA_FEATURES = FEATURES.map((feature, i) => ({ ...feature, ...USA_COPY[i] }));

// One illustration scale, stroke language and brand accent across all six points.
// All visible wording and example figures are retained from the original section.
function Infographic({ step }: { step: number }) {
  return (
    <div className={styles.infographic} aria-hidden="true">
      <svg className={styles.illustration} viewBox="0 0 360 180" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        {step === 0 && <>
          <path className={styles.guide} d="M24 149h312M24 123h312" />
          <g data-graphic>
            <circle className={styles.softFill} cx="91" cy="60" r="41" />
            <circle className={styles.guide} cx="91" cy="60" r="34" />
            <text className={styles.secondaryNumber} x="91" y="72">38</text>
          </g>
          <path data-draw pathLength="1" d="M153 60h54m-9-8 9 8-9 8" />
          <g data-graphic>
            <circle className={styles.softFill} cx="269" cy="60" r="41" />
            <circle cx="269" cy="60" r="34" strokeDasharray="174 40" transform="rotate(-90 269 60)" />
            <text className={styles.number} x="269" y="72">34</text>
          </g>
          <path className={styles.areaFill} d="M25 114C59 110 69 132 100 127S144 135 177 132 217 153 253 146 297 158 335 153V165H25Z" />
          <path data-draw pathLength="1" d="M25 114C59 110 69 132 100 127S144 135 177 132 217 153 253 146 297 158 335 153" strokeWidth="2.2" />
          <g data-graphic><circle cx="335" cy="153" r="8" className={styles.halo} /><circle cx="335" cy="153" r="3" className={styles.solidFill} /></g>
        </>}
        {step === 1 && <>
          <ellipse className={styles.guide} cx="180" cy="90" rx="139" ry="66" />
          <path data-draw pathLength="1" className={styles.connector} d="M180 90 47 54M180 90 47 126M180 90 107 27M180 90 107 153M180 90V22M180 90v68M180 90 253 27M180 90 253 153M180 90 313 54M180 90 313 126" />
          {[[47,54],[47,126],[107,27],[107,153],[180,22],[180,158],[253,27],[253,153],[313,54],[313,126]].map(([x,y],i) => <g data-graphic key={i}><circle className={styles.node} cx={x} cy={y} r="9" /><circle className={styles.solidFill} cx={x} cy={y} r="2.5" /></g>)}
          <g data-graphic><circle className={styles.softFill} cx="180" cy="90" r="38" /><circle className={styles.node} cx="180" cy="90" r="29" /><path d="M158 91h10l6-12 9 25 6-13h13" strokeWidth="2" /></g>
        </>}
        {step === 2 && <>
          <g data-graphic>
            <circle className={styles.softFill} cx="85" cy="90" r="68" />
            <circle className={styles.guide} cx="85" cy="90" r="55" strokeWidth="4" />
            <circle data-score cx="85" cy="90" r="55" strokeWidth="4" pathLength="100" strokeDasharray="82 100" transform="rotate(-90 85 90)" />
            <text className={styles.number} x="85" y="94">82</text>
            <text className={styles.smallText} x="85" y="116">out of 100</text>
          </g>
          <path className={styles.guide} d="M175 140h161M175 103h161M175 66h161" />
          <path data-draw pathLength="1" d="M181 137h18q11 0 16-11l12-23q5-10 17-10h13q11 0 17-11l14-27q6-12 19-12h25" strokeWidth="2.2" />
          {[[181,137],[247,93],[329,43]].map(([x,y],i) => <g data-graphic key={i}><circle className={styles.node} cx={x} cy={y} r="8" /><circle className={styles.solidFill} cx={x} cy={y} r="2.5" /></g>)}
        </>}
        {step === 3 && <>
          <path data-draw pathLength="1" className={styles.connector} d="M71 90h218" />
          {[0,1,2].map((i) => <g data-graphic key={i} transform={`translate(${20 + i * 112} 43)`}>
            <rect className={styles.tile} width="96" height="96" rx="22" />
            <g transform="translate(24 20)" strokeWidth="1.7">
              {i === 0 ? <><circle cx="24" cy="24" r="12" /><circle className={styles.guide} cx="24" cy="24" r="8" /><path d="M4 9v11q0 4 4 4V9M6 24v16M42 9v31M42 9c-8 6-8 14 0 14" /></> : i === 1 ? <><path d="m10 28 9-11 9 6 10-5M17 41l7-14 11 12M20 18l8-5" /><circle cx="31" cy="7" r="4" /><path className={styles.guide} d="M4 36h7M1 41h9" /></> : <><rect x="15" y="6" width="18" height="36" rx="9" transform="rotate(35 24 24)" /><path d="m17 19 14 10M27 12l3 2" /></>}
            </g>
            <path className={styles.guide} d="M34 77h28" />
          </g>)}
        </>}
        {step === 4 && <>
          <path data-draw pathLength="1" className={styles.connector} d="M48 91v18q0 10 10 10h244q10 0 10-10V91M136 91v28m88-28v28m-44 0v17" />
          {[48,136,224,312].map((x,i)=><g data-graphic key={i} transform={`translate(${x} 57)`}>
            <circle className={styles.softFill} r="32" />
            <circle className={styles.guide} r="27" />
            <circle cx="0" cy={i === 3 ? -3 : -6} r={i === 3 ? 6 : 8} />
            <path d={i === 3 ? "M-12 18v-2a12 12 0 0 1 24 0v2" : "M-15 19v-4a15 15 0 0 1 30 0v4"} />
          </g>)}
          <g data-graphic><rect className={styles.tile} x="160" y="135" width="40" height="28" rx="8" /><path d="M171 148h18M175 153h10" /></g>
        </>}
        {step === 5 && <>
          <g data-graphic>
            <rect className={styles.softFill} x="24" y="43" width="67" height="100" rx="11" transform="rotate(-7 57 93)" />
            <rect className={styles.tile} x="35" y="35" width="67" height="100" rx="11" />
            <path d="M49 59h39M49 101h33M49 112h23" className={styles.guide} />
            <path d="M49 82h8l5-8 7 16 6-10h13" />
          </g>
          <path data-draw pathLength="1" d="M125 86h52m-9-8 9 8-9 8" />
          <g data-graphic>
            <circle className={styles.softFill} cx="265" cy="87" r="64" />
            <circle className={styles.guide} cx="265" cy="87" r="55" />
            <circle cx="265" cy="65" r="16" />
            <path d="M234 123v-11a31 31 0 0 1 62 0v11M252 85v18a13 13 0 0 0 26 0V85M265 116v9" />
            <circle className={styles.node} cx="265" cy="128" r="3" />
          </g>
        </>}
      </svg>
    </div>
  );
}

export function MyHealthShowcase({ region = "IN" }: { region?: "IN" | "US" }) {
  const features = region === "US" ? USA_FEATURES : FEATURES;
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const featureRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef<SVGPathElement>(null);
  const progressRef = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const reduced = useReducedMotion();
  const inView = useInView(rootRef, { amount: .3 });
  const loadModel = useInView(rootRef, { once: true, margin: "300px" });
  const feature = features[active];
  const playing = inView && pageVisible && !paused && !reduced;
  const marker: BodyMarker = { id: "preview-focus", x: feature.x, y: feature.y, z: .35, zoom: feature.zoom };
  // Reuse the My Health camera's eased focus for close-ups, returning to the
  // full-body framing between them. Keep the wider view for reduced motion.
  const focus = inView && !reduced && feature.zoom > 1 ? marker : null;

  useEffect(() => {
    let cancelled = false;
    let ctx: ReturnType<typeof gsap.context> | undefined;
    (async () => {
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      const section = rootRef.current?.closest("section");
      if (cancelled || !section) return;
      gsap.registerPlugin(ScrollTrigger);
      ctx = gsap.context(() => {
        const mm = gsap.matchMedia();
        mm.add("(prefers-reduced-motion: no-preference)", () => {
          section.querySelectorAll("[data-mh-reveal]").forEach((el) => {
            gsap.from(el, { y: 32, opacity: 0, duration: 1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 90%", once: true } });
          });
          gsap.from(`.${styles.model}`, { y: 45, opacity: 0, duration: 1.3, ease: "power3.out", scrollTrigger: { trigger: stageRef.current, start: "top 82%", once: true } });
          gsap.from(cardRef.current, { y: 28, opacity: 0, duration: 1, ease: "power3.out", scrollTrigger: { trigger: cardRef.current, start: "top 90%", once: true } });
        });
      }, section);
    })();
    return () => { cancelled = true; ctx?.revert(); };
  }, []);

  useEffect(() => {
    const update = () => setPageVisible(!document.hidden);
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => setActive((a) => (a + 1) % FEATURES.length), DURATION);
    const progress = gsap.fromTo(progressRef.current, { scaleX: 0 }, { scaleX: 1, duration: DURATION / 1000, ease: "none" });
    return () => { window.clearTimeout(timer); progress.kill(); };
  }, [active, playing]);

  useEffect(() => {
    if (reduced || !inView || !pageVisible) return;
    const ctx = gsap.context(() => {
      const el = featureRef.current;
      if (!el) return;
      const tl = gsap.timeline();
      tl.from(el.querySelectorAll("[data-feature-copy]"), { opacity: 0, y: 14, stagger: .12, duration: .65, ease: "power2.out" })
        .from(el.querySelectorAll("[data-graphic]"), { opacity: 0, y: "+=6", stagger: .09, duration: .7, ease: "power2.out" }, .25);
      const paths = el.querySelectorAll("[data-draw]");
      const scores = el.querySelectorAll("[data-score]");
      if (paths.length) tl.fromTo(paths, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.4, stagger: .15, ease: "power2.out" }, .3);
      if (scores.length) tl.fromTo(scores, { attr: { "stroke-dasharray": "0 100" } }, { attr: { "stroke-dasharray": "82 100" }, duration: 1.5, ease: "power2.out" }, .3);
    }, featureRef);
    return () => ctx.revert();
  }, [active, reduced, inView, pageVisible]);

  // The leader follows the actual marker projection as the model turns.
  useEffect(() => {
    if (!inView || !pageVisible) return;
    let frame = 0;
    const drawPointer = () => {
      const stage = stageRef.current;
      const point = stage?.querySelector<HTMLElement>("[data-marker]");
      const card = cardRef.current;
      if (stage && point && card && pointerRef.current) {
        const s = stage.getBoundingClientRect();
        const p = point.getBoundingClientRect();
        const c = card.getBoundingClientRect();
        const x = p.left + p.width / 2 - s.left;
        const y = p.top + p.height / 2 - s.top;
        const stacked = c.width > s.width * .7;
        const endX = stacked ? c.left + c.width / 2 - s.left : c.left - s.left;
        const endY = stacked ? c.top - s.top : c.top + 48 - s.top;
        pointerRef.current.setAttribute("d", stacked ? `M${x},${y} V${endY - 18} L${endX},${endY}` : `M${x},${y} H${x + 28} L${endX - 28},${endY} H${endX}`);
        pointerRef.current.style.opacity = point.style.opacity || "0";
      }
      frame = requestAnimationFrame(drawPointer);
    };
    drawPointer();
    return () => cancelAnimationFrame(frame);
  }, [inView, pageVisible]);

  return (
    <div ref={rootRef} className={styles.showcase}>
      <h3 data-mh-reveal className={styles.heading}>What’s inside, at a glance</h3>
      <div ref={stageRef} className={styles.stage}>
        <div className={styles.modelBackdrop} aria-hidden="true"><div className={styles.orbit} /><div className={styles.orbitInner} /></div>
        <div className={styles.model}>
          {loadModel && <BodyModel turn={feature.turn} markers={[marker]} focus={focus}><span data-marker="preview-focus" className={styles.marker} aria-hidden="true" inert><i /></span></BodyModel>}
        </div>
        <svg className={styles.pointer} aria-hidden="true"><path ref={pointerRef} fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
        <div ref={cardRef} className={styles.card}>
          <div ref={featureRef} key={active}>
            <h4 data-feature-copy>{feature.title}</h4>
            <p data-feature-copy>{feature.copy}</p>
            <Infographic step={active} />
          </div>
          <div className={styles.controls}>
            <div className={styles.navigation} aria-label="My Health features">{features.map((item, i) => <button key={item.title} type="button" aria-label={item.title} aria-pressed={active === i} onClick={() => { setActive(i); setPaused(true); }} className={active === i ? styles.selected : undefined}><span /></button>)}</div>
            <button className={styles.pause} type="button" onClick={() => setPaused(!paused)} aria-label={paused ? "Play feature tour" : "Pause feature tour"} aria-pressed={paused}><svg viewBox="0 0 24 24" aria-hidden="true">{paused ? <path d="m8 5 11 7-11 7Z" fill="currentColor" /> : <path d="M8 6v12M16 6v12" stroke="currentColor" strokeWidth="2" />}</svg></button>
          </div>
          <span ref={progressRef} className={styles.progress} aria-hidden="true" />
        </div>
      </div>
      <a className={styles.explore} href="/myhealth">Explore more <ArrowRight className="h-4 w-4" /></a>
    </div>
  );
}
