"use client";

/* The Yoda Longevity pages lived at /lounge until 20 Nov 2026. Old links land here and go straight on to the
   same page under /longevity, keeping any ?query and #section. On Netlify the _redirects file answers first
   with a 301; this page covers the dev server and any host without that file. */

import { useEffect } from "react";

export default function LoungeMoved({ to }: { to: string }) {
  useEffect(() => {
    window.location.replace(to + window.location.search + window.location.hash);
  }, [to]);
  return (
    <main className="mx-auto grid min-h-[60svh] max-w-[640px] place-content-center px-[var(--gutter)] py-24 text-center">
      <meta httpEquiv="refresh" content={`0; url=${to}`} />
      <h1 className="t-h3">This page has moved.</h1>
      <p className="mt-4 t-body">
        <a href={to} className="font-medium text-accentink underline underline-offset-4">Go to Yoda Longevity</a>
      </p>
    </main>
  );
}
