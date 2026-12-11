"use client";

import { useEffect, useRef } from "react";

/* ============================================================
   The membership card as a short 3D clip. It waits until the section is on screen, plays once,
   and holds its last frame (no loop, no restart). Reduced motion skips straight to the end.
   ============================================================ */
export function MembershipVideo({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const showLastFrame = () => {
      const jump = () => {
        if (Number.isFinite(video.duration)) video.currentTime = Math.max(0, video.duration - 0.05);
      };
      if (video.readyState >= 1) jump();
      else video.addEventListener("loadedmetadata", jump, { once: true });
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      showLastFrame();
      return;
    }
    let played = false;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || played) return;
        played = true;
        video.play().catch(showLastFrame); // autoplay refused: still show the finished card
        io.disconnect();
      },
      { threshold: 0.45 },
    );
    io.observe(video);
    return () => io.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      src="/membership-card.mp4"
      muted
      playsInline
      preload="auto"
      disablePictureInPicture
      aria-label="Mr Yoda Club membership card"
      className={`block h-auto w-full rounded-[30px] object-cover shadow-[0_36px_90px_-46px_rgba(35,77,40,.45)] ${className}`}
    />
  );
}
