"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Close } from "@/components/marketing/ui";

/* A YouTube video in a dialog over the page (the founder story, 2026-10-12): the privacy-enhanced
   embed autoplays when opened and is unmounted on close, so the sound stops with it. Escape and the
   backdrop close it, Lenis pauses while it is up, focus returns to the opener. */
export function VideoDialog({
  videoId,
  title,
  trigger,
}: {
  videoId: string;
  title: string;
  trigger: (open: () => void) => ReactNode;
}) {
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const opener = useRef<Element | null>(null);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const lenis = (window as unknown as { lenis?: { stop: () => void; start: () => void } }).lenis;
    lenis?.stop();
    closeBtn.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      lenis?.start();
      (opener.current as HTMLElement | null)?.focus?.();
    };
  }, [open]);

  const show = () => {
    opener.current = document.activeElement;
    setOpen(true);
  };

  return (
    <>
      {trigger(show)}
      {mounted &&
        open &&
        createPortal(
          <div className="fixed inset-0 z-[95] grid place-items-center p-4 sm:p-8" role="dialog" aria-modal="true" aria-label={title}>
            <div onClick={() => setOpen(false)} className="absolute inset-0 animate-[fadeIn_.25s_ease-out] bg-[#1a140f]/80 backdrop-blur-sm" />
            <div className="relative w-full max-w-5xl animate-[fadeIn_.3s_ease-out]">
              <button
                ref={closeBtn}
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close the video"
                className="absolute -top-14 right-0 grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
              >
                <Close className="h-5 w-5" />
              </button>
              <div className="aspect-video overflow-hidden rounded-[20px] bg-black shadow-[0_40px_120px_-40px_rgba(0,0,0,.8)]">
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1`}
                  title={title}
                  allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                  allowFullScreen
                  className="h-full w-full"
                />
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
