"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Check, Close } from "./ui";

/* ============================================================
   ShareBar: social sharing for a blog article. The URL is read
   from window.location on the client (metadataBase may be a
   localhost fallback in the export), so links render disabled
   until hydration and then point at the real page. Copy link
   falls back to a hidden textarea when the Clipboard API is
   unavailable and only confirms when one of the two actually
   copied; the confirmation never changes the button's footprint
   (a fixed-width label slot, or a floating label in compact
   mode), so nothing below the row moves. The native share sheet
   appears only where navigator.share exists.
   ============================================================ */

const enc = encodeURIComponent;
const SHARE_TARGETS = (title: string, url: string) => [
  { key: "x", label: "Share on X", short: "X", href: `https://twitter.com/intent/tweet?text=${enc(title)}&url=${enc(url)}`, Icon: XIcon },
  { key: "linkedin", label: "Share on LinkedIn", short: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}`, Icon: LinkedInIcon },
  { key: "whatsapp", label: "Share on WhatsApp", short: "WhatsApp", href: `https://wa.me/?text=${enc(`${title} ${url}`)}`, Icon: WhatsAppIcon },
  { key: "facebook", label: "Share on Facebook", short: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}`, Icon: FacebookIcon },
];

const CONTROL =
  "inline-flex h-10 items-center justify-center gap-2 rounded-full border border-hair-strong bg-white text-ink transition-colors hover:bg-[#ecf7ee] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand aria-disabled:pointer-events-none aria-disabled:opacity-50";

type CopyState = "idle" | "copied" | "failed";
const COPY_LABEL: Record<CopyState, string> = { idle: "Copy link", copied: "Link copied", failed: "Copy failed" };
const COPY_STATES: readonly CopyState[] = ["idle", "copied", "failed"];
const COPY_TONE: Record<CopyState, string> = { idle: "", copied: "text-accentink", failed: "text-[#b8453b]" };

/* browser-only facts read through useSyncExternalStore: the server renders the
   fallbacks (no URL, no native share) and the client fills them in on hydration */
const noSubscribe = () => () => {};
const readPageUrl = () => window.location.href.split("#")[0];
const readCanShare = () => typeof navigator.share === "function";
const serverUrl = () => "";
const serverCanShare = () => false;

export function ShareBar({ title, dek, compact = false, className = "" }: { title: string; dek?: string; compact?: boolean; className?: string }) {
  const url = useSyncExternalStore(noSubscribe, readPageUrl, serverUrl);
  const canShare = useSyncExternalStore(noSubscribe, readCanShare, serverCanShare);
  const [copy, setCopy] = useState<CopyState>("idle");
  const timer = useRef<number | undefined>(undefined);

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );

  const copyLink = async () => {
    const link = url || window.location.href.split("#")[0];
    let ok = false;
    try {
      await navigator.clipboard.writeText(link);
      ok = true;
    } catch {
      // clipboard API can be unavailable (insecure context, headless): fall back to execCommand,
      // trusting its boolean result rather than assuming it worked
      try {
        const ta = document.createElement("textarea");
        ta.value = link;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        try {
          ok = document.execCommand("copy");
        } finally {
          ta.remove();
        }
      } catch {
        ok = false;
      }
    }
    setCopy(ok ? "copied" : "failed");
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopy("idle"), 2400);
  };

  const nativeShare = () => {
    navigator.share({ title, text: dek, url: url || window.location.href }).catch(() => {});
  };

  const pad = compact ? "w-10" : "px-4";
  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`} role="group" aria-label="Share this article">
      {SHARE_TARGETS(title, url).map(({ key, label, short, href, Icon }) => (
        <a
          key={key}
          href={url ? href : undefined}
          aria-disabled={!url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={label}
          title={label}
          className={`${CONTROL} ${pad}`}
        >
          <Icon className="h-4 w-4" />
          {!compact && <span className="font-13 font-semibold">{short}</span>}
        </a>
      ))}
      <button type="button" onClick={copyLink} aria-label={COPY_LABEL[copy]} title="Copy link" className={`${CONTROL} relative ${pad}`}>
        {copy === "copied" ? <Check className="h-4 w-4 text-accentink" /> : copy === "failed" ? <Close className="h-4 w-4 text-[#b8453b]" /> : <LinkIcon className="h-4 w-4" />}
        {compact ? (
          /* compact: the 40px disc keeps its size; the result floats below it */
          copy !== "idle" && (
            <span className="pointer-events-none absolute left-1/2 top-full z-[1] mt-2 -translate-x-1/2 whitespace-nowrap rounded-full bg-ink px-3 py-1.5 t-chip text-white shadow-[0_10px_30px_-14px_rgba(10,23,18,.5)]">
              {COPY_LABEL[copy]}
            </span>
          )
        ) : (
          /* full: the three labels share one grid cell so the slot is as wide as the widest */
          <span className="grid justify-items-center font-13 font-semibold">
            {COPY_STATES.map((k) => (
              <span key={k} className={`col-start-1 row-start-1 whitespace-nowrap ${k === copy ? COPY_TONE[k] : "invisible"}`}>
                {COPY_LABEL[k]}
              </span>
            ))}
          </span>
        )}
      </button>
      {canShare && (
        <button type="button" onClick={nativeShare} aria-label="Share…" title="Share…" className={`${CONTROL} ${pad}`}>
          <ShareIcon className="h-4 w-4" />
          {!compact && <span className="font-13 font-semibold">Share…</span>}
        </button>
      )}
      <span className="sr-only" aria-live="polite">
        {copy === "copied" ? "Link copied to clipboard" : copy === "failed" ? "Copy failed" : ""}
      </span>
    </div>
  );
}

/* ---------- icons (kept local: the shared icon set has no social marks) ---------- */
interface IconProps {
  className?: string;
}
function XIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M18.9 1.15h3.68l-8.04 9.19L24 22.85h-7.41l-5.8-7.58-6.64 7.58H.47l8.6-9.83L0 1.15h7.59l5.24 6.93 6.07-6.93Zm-1.29 19.5h2.04L6.49 3.24H4.3l13.31 17.4Z" />
    </svg>
  );
}
function LinkedInIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13Zm1.78 13.02H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
    </svg>
  );
}
function WhatsAppIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.23-.64.08-.3-.15-1.26-.46-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.48-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.87 1.21 3.07.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.7.62.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2-1.41.25-.7.25-1.29.18-1.41-.08-.13-.28-.2-.57-.35ZM12.05 21.78h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.9-9.88a9.82 9.82 0 0 1 6.98 2.9 9.82 9.82 0 0 1 2.9 7c0 5.44-4.44 9.87-9.89 9.87Zm8.41-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.9 0-3.18-1.24-6.17-3.48-8.41Z" />
    </svg>
  );
}
function FacebookIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M24 12.07C24 5.45 18.63.07 12 .07S0 5.45 0 12.07c0 5.99 4.39 10.95 10.13 11.85v-8.38H7.08v-3.47h3.05V9.43c0-3.01 1.79-4.67 4.53-4.67 1.31 0 2.69.24 2.69.24v2.95h-1.52c-1.49 0-1.95.93-1.95 1.87v2.25h3.33l-.53 3.47h-2.8v8.38C19.61 23.03 24 18.06 24 12.07Z" />
    </svg>
  );
}
function LinkIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden>
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function ShareIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden>
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <path d="m8.59 13.51 6.83 3.98M15.41 6.51l-6.82 3.98" strokeLinecap="round" />
    </svg>
  );
}
