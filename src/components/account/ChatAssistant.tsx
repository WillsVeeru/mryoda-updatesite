"use client";

import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import { AcIcon } from "./AcIcon";

type QA = { question: string; answer: string };
type Props = {
  pageKey: string;   // per-page memory key (kept for callers; behaviour is per-load)
  summary: string;   // proactive page summary (preview + bot's first message)
  question: string;  // suggested follow-up the user can tap
  answer: string;    // canned reply (no live AI backend)
  qa?: QA[];         // optional: several seeded Q&As (overrides question/answer when set)
};

type Mode = "hidden" | "peek" | "open";

// Deterministic "particle dissolve" field for the preview's close animation.
const rnd = (n: number) => { const x = Math.sin(n * 99.13) * 9999; return x - Math.floor(x); };
const PEEK_PARTICLES = Array.from({ length: 28 }, (_, i) => {
  const ang = rnd(i + 13) * Math.PI * 2;
  const reach = 46 + rnd(i + 3) * 78;
  const colors = ["#57C46E", "#4ED08A", "#9af0c4", "#ffffff"];
  return {
    x: Math.round(rnd(i + 1) * 100),
    y: Math.round(rnd(i + 7) * 100),
    dx: Math.round(Math.cos(ang) * reach),
    dy: Math.round(Math.sin(ang) * reach - (34 + rnd(i + 5) * 54)),
    s: 2 + Math.round(rnd(i + 9) * 3),
    delay: Math.round(rnd(i + 11) * 130),
    c: colors[i % colors.length],
  };
});

/**
 * Proactive chat assistant that grows out of the "Talk to me" FAB.
 * Ported from my-health — non-blocking preview → full popup on click.
 */
export default function ChatAssistant({ summary, question, answer, qa }: Props) {
  // the conversation seeds: either the multi-question thread or the single Q&A
  const thread: QA[] = qa && qa.length > 0 ? qa : [{ question, answer }];
  const [mode, setMode] = useState<Mode>("hidden");
  const [asked, setAsked] = useState<number[]>([]);        // thread indices asked, in order
  const [typingIdx, setTypingIdx] = useState<number | null>(null);
  const [peekTyped, setPeekTyped] = useState("");
  const [dissolving, setDissolving] = useState(false);
  const [wiggle, setWiggle] = useState(false);
  const bodyRef = useRef<HTMLDivElement>(null);
  const askTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const typeTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const dissolveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wiggleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wiggleOffTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const vanishTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setMode((m) => (m === "hidden" ? "peek" : m)), 1600);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (mode !== "peek") return;
    const reduce = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { setPeekTyped(summary); return; }
    setPeekTyped("");
    let i = 0;
    const start = setTimeout(() => {
      typeTimer.current = setInterval(() => {
        i += 1;
        setPeekTyped(summary.slice(0, i));
        if (i >= summary.length && typeTimer.current) clearInterval(typeTimer.current);
      }, 22);
    }, 280);
    return () => { clearTimeout(start); if (typeTimer.current) clearInterval(typeTimer.current); };
  }, [mode, summary]);

  useEffect(() => {
    if (mode === "open" && bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
  }, [mode, asked, typingIdx]);

  useEffect(() => () => {
    if (askTimer.current) clearTimeout(askTimer.current);
    if (typeTimer.current) clearInterval(typeTimer.current);
    if (dissolveTimer.current) clearTimeout(dissolveTimer.current);
    if (wiggleTimer.current) clearTimeout(wiggleTimer.current);
    if (wiggleOffTimer.current) clearTimeout(wiggleOffTimer.current);
    if (vanishTimer.current) clearTimeout(vanishTimer.current);
  }, []);

  const expand = () => { setAsked([]); setTypingIdx(null); setMode("open"); };
  const close = () => setMode("hidden");
  const vanish = useCallback(() => {
    const reduce = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { setMode("hidden"); return; }
    setDissolving(true);
    dissolveTimer.current = setTimeout(() => { setDissolving(false); setMode("hidden"); }, 640);
  }, []);
  const dismissPeek = (e: React.MouseEvent) => { e.stopPropagation(); vanish(); };
  const ask = (i: number) => {
    setAsked((a) => [...a, i]);
    setTypingIdx(i);
    if (askTimer.current) clearTimeout(askTimer.current);
    askTimer.current = setTimeout(() => setTypingIdx(null), 850);
  };
  const holdPeek = () => {
    if (vanishTimer.current) { clearTimeout(vanishTimer.current); vanishTimer.current = null; }
    if (wiggleTimer.current) { clearTimeout(wiggleTimer.current); wiggleTimer.current = null; }
  };

  useEffect(() => {
    if (mode !== "peek") return;
    wiggleTimer.current = setTimeout(() => { setWiggle(true); wiggleOffTimer.current = setTimeout(() => setWiggle(false), 700); }, 5000);
    vanishTimer.current = setTimeout(() => vanish(), 10000);
    return () => {
      if (wiggleTimer.current) clearTimeout(wiggleTimer.current);
      if (wiggleOffTimer.current) clearTimeout(wiggleOffTimer.current);
      if (vanishTimer.current) clearTimeout(vanishTimer.current);
    };
  }, [mode, vanish]);

  return (
    <>
      {mode === "peek" && (
        <div className={`chat-peek-wrap${wiggle ? " is-wiggle" : ""}${dissolving ? " is-dissolving" : ""}`}>
          <button type="button" className="chat-peek-x" aria-label="Dismiss preview" onClick={dismissPeek}>
            <AcIcon name="close" />
          </button>
          <div
            className="chat-peek"
            role="button"
            tabIndex={0}
            aria-label="Open chat with Mr Yoda"
            onMouseEnter={holdPeek}
            onFocus={holdPeek}
            onClick={expand}
            onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); expand(); } }}
          >
            <span className="chat-peek-ava" aria-hidden="true">
              <video src="/images/search.mp4" autoPlay loop muted playsInline />
            </span>
            <span className="chat-peek-main">
              <span className="chat-peek-name">Mr Yoda<span className="chat-peek-dot" aria-hidden="true" /></span>
              <span className="chat-peek-text" aria-label={summary}>
                {peekTyped}
                {peekTyped.length < summary.length && <span className="chat-peek-caret" aria-hidden="true" />}
              </span>
            </span>
            <span className="chat-peek-cue" aria-hidden="true">
              <AcIcon name="arrow-right" />
            </span>
          </div>
          {dissolving && (
            <span className="chat-peek-particles" aria-hidden="true">
              {PEEK_PARTICLES.map((p, i) => (
                <i
                  key={i}
                  style={{
                    left: `${p.x}%`, top: `${p.y}%`, width: p.s, height: p.s,
                    background: p.c, animationDelay: `${p.delay}ms`,
                    ["--dx" as string]: `${p.dx}px`, ["--dy" as string]: `${p.dy}px`,
                  } as React.CSSProperties}
                />
              ))}
            </span>
          )}
        </div>
      )}

      {mode === "open" && (
        <div className="chat-pop" role="dialog" aria-label="AI health assistant">
          <div className="chat-pop-head">
            <span className="chat-pop-ava" aria-hidden="true">
              <video src="/images/search.mp4" autoPlay loop muted playsInline />
            </span>
            <span className="chat-pop-id">
              <span className="chat-pop-name">Mr Yoda</span>
              <span className="chat-pop-status">Online</span>
            </span>
            <a className="chat-pop-act chat-pop-expand" href="/account" aria-label="Open account home" title="Open account home">
              <AcIcon name="expand" />
            </a>
            <button type="button" className="chat-pop-act chat-pop-x" aria-label="Close assistant" onClick={close}>
              <AcIcon name="close" />
            </button>
          </div>

          <div className="chat-pop-body" ref={bodyRef} data-lenis-prevent>
            <p className="chat-msg chat-msg--bot">{summary}</p>
            {asked.map((i) => (
              <Fragment key={i}>
                <p className="chat-msg chat-msg--user">{thread[i].question}</p>
                {typingIdx === i ? (
                  <span className="chat-typing" aria-label="Assistant is typing"><span /><span /><span /></span>
                ) : (
                  <p className="chat-msg chat-msg--bot">{thread[i].answer}</p>
                )}
              </Fragment>
            ))}
          </div>

          {typingIdx === null && asked.length < thread.length && (
            <div className="chat-suggests">
              {thread.map((t, i) => asked.includes(i) ? null : (
                <button type="button" className="chat-suggest" key={i} onClick={() => ask(i)}>
                  <AcIcon name="sparkle" className="cs-ic" />
                  <span>{t.question}</span>
                  <AcIcon name="arrow-right" className="cs-arrow" />
                </button>
              ))}
            </div>
          )}

          <form className="chat-input" onSubmit={(e) => e.preventDefault()}>
            <input type="text" placeholder="Message Mr Yoda…" aria-label="Message Mr Yoda" />
            <button type="submit" className="chat-send" aria-label="Send message" tabIndex={-1}>
              <AcIcon name="send" />
            </button>
          </form>
        </div>
      )}

      {mode === "hidden" && (
        <button className="chatbot-fab" id="chatbotFab" aria-label="Talk to your AI health assistant" onClick={expand}>
          <span className="chatbot-label">Talk to me</span>
          <span className="chatbot-orb">
            <video src="/images/search.mp4" autoPlay loop muted playsInline />
          </span>
        </button>
      )}
    </>
  );
}
