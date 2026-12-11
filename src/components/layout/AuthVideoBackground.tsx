"use client";

/**
 * Client component — keeps the video element mounted in the React tree
 * across page navigations so the video never restarts / "reloads".
 */
export function AuthVideoBackground() {
  return (
    <>
      {/* Blurred looping background video */}
      <video
        src="/videos/login.mp4"
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 h-full w-full object-cover blur-[6px] brightness-[0.7] saturate-[1.2] scale-[1.06]"
        aria-hidden="true"
      />

      {/* Gradient overlay for depth */}
      <div
        className="absolute inset-0 bg-[linear-gradient(135deg,rgba(14,21,18,0.55)_0%,rgba(0,0,0,0.45)_100%)]"
        aria-hidden="true"
      />
    </>
  );
}
