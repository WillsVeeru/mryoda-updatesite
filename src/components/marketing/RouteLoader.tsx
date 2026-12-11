"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { LottieLoader } from "@/components/ui/LottieLoader";
import { NAV_ATTR, NAV_EVENT, NAV_FLAG } from "@/lib/route-loader-boot";

/* ============================================================
   Route loader: the same brand animation the region switch uses, in
   white, over a frosted blur of the page while the browser moves to
   another page. No text.

   Leaving: the overlay appears the moment a cross-document navigation
   starts (a plain link click, or the Navigation API where the browser
   has it, which also catches `location.href` and form navigations) and
   stays up until the next page paints. A timestamped session flag is
   left behind.

   Arriving: the inline boot script in the layout reads that flag before
   any content is parsed and marks <html data-nav>, so the CSS shows the
   overlay on the first paint. Once hydrated, this component takes over,
   holds until the page has loaded (bounded), then fades out.

   Programmatic navigations call beginNavigation() first; a client-side route
   change then fades it. A back/forward restore from the bfcache clears it
   instantly, Escape or a failed navigation gives the page back at once, a
   navigation that never happens gives it back after a stall, and the boot script
   drops its own mark after a few seconds so a page whose JavaScript never
   runs cannot stay frosted. Until the animation has drawn, a thin CSS ring
   stands in so the frost is never empty.
   ============================================================ */

const MIN_ON_MS = 520; // never flash shorter than this on arrival
const SEEN_MS = 450; // and keep the animation itself on screen at least this long once it has drawn
const MAX_ON_MS = 2600; // but never hold longer if the page (or the animation) is slow
const STALL_MS = 6000; // navigation never happened (blocked/cancelled): give the page back
const SOFT_MS = 300; // a client-side route change: let the overlay be seen at least this long
const FADE_MS = 360; // matches the CSS fade-out

type Phase = "off" | "on" | "out";

type NavigateEvent = Event & {
  destination: { url: string; sameDocument: boolean };
  navigationType: "push" | "replace" | "reload" | "traverse";
  hashChange: boolean;
  downloadRequest: string | null;
};

const samePage = (url: URL) =>
  url.pathname.replace(/\/+$/, "") === location.pathname.replace(/\/+$/, "") && url.search === location.search;

export function RouteLoader() {
  const [phase, setPhase] = useState<Phase>("off");
  const [drawn, setDrawn] = useState(false); // the Lottie is on screen (until then a CSS ring stands in)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const onAnimReady = useRef<() => void>(() => {}); // set by the arrival logic below, retired once it has served
  const phaseRef = useRef<Phase>("off");
  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);
  /* client-side route changes (router.push) end a departure that beginNavigation() started */
  const pathname = usePathname();
  const prevPath = useRef(pathname);
  const soft = useRef<() => void>(() => {});
  useEffect(() => {
    if (prevPath.current === pathname) return;
    prevPath.current = pathname;
    soft.current();
  }, [pathname]);

  useEffect(() => {
    const html = document.documentElement;
    const clear = () => {
      timers.current.forEach(clearTimeout);
      timers.current = [];
    };
    const later = (fn: () => void, ms: number) => timers.current.push(setTimeout(fn, ms));
    const dropFlag = () => {
      try {
        sessionStorage.removeItem(NAV_FLAG);
      } catch {
        /* ignore */
      }
    };

    /* arrival bookkeeping: single-use, retired by whatever ends the hold */
    let arrival: { loaded: boolean; drawnAt: number | null } | null = null;
    const onLoad = () => {
      if (!arrival) return;
      arrival.loaded = true;
      settle();
    };
    const endArrival = () => {
      if (!arrival) return;
      arrival = null;
      window.removeEventListener("load", onLoad);
      onAnimReady.current = () => {};
    };

    /* fade the overlay away; the root attribute goes first so the CSS fade can run */
    const fadeOut = () => {
      clear();
      endArrival();
      html.removeAttribute(NAV_ATTR);
      setPhase("out");
      later(() => {
        setPhase("off");
        setDrawn(false);
      }, FADE_MS);
    };
    /* drop it instantly (bfcache restore) */
    const hide = () => {
      clear();
      endArrival();
      html.removeAttribute(NAV_ATTR);
      dropFlag();
      setPhase("off");
      setDrawn(false);
    };
    /* leaving: show, and leave a flag so the next page keeps the loader up */
    const depart = () => {
      clear();
      endArrival();
      setPhase("on");
      try {
        sessionStorage.setItem(NAV_FLAG, String(Date.now()));
      } catch {
        /* ignore */
      }
      later(() => {
        dropFlag();
        fadeOut();
      }, STALL_MS);
    };
    /* the route changed without a document load: the frost has done its job */
    soft.current = () => {
      if (phaseRef.current !== "on") return;
      clear();
      dropFlag();
      later(fadeOut, SOFT_MS);
    };
    /* arrival: fade once the page has loaded and the animation has had a moment on
       screen, whichever is later. Times run from when this document started to
       arrive (the response, not the request, so a slow network does not eat the
       hold), and not from hydration, so a slow script cannot stretch it. */
    const arrivedAt = (performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined)?.responseStart ?? 0;
    const sinceArrival = () => performance.now() - arrivedAt;
    const settle = () => {
      if (!arrival || !arrival.loaded || arrival.drawnAt === null) return;
      clear();
      later(fadeOut, Math.max(0, MIN_ON_MS - sinceArrival(), SEEN_MS - (performance.now() - arrival.drawnAt)));
    };

    /* arriving with the boot script's mark (the CSS is already showing the frost): take it over */
    if (html.hasAttribute(NAV_ATTR)) {
      arrival = { loaded: document.readyState === "complete", drawnAt: null };
      later(() => setPhase("on"), 0);
      onAnimReady.current = () => {
        if (!arrival) return;
        arrival.drawnAt = performance.now();
        settle();
      };
      if (!arrival.loaded) window.addEventListener("load", onLoad, { once: true });
      later(fadeOut, Math.max(0, MAX_ON_MS - sinceArrival())); // hard cap
    }

    /* plain link clicks to another page of the site */
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      let url: URL;
      try {
        url = new URL(a.href, location.href);
      } catch {
        return;
      }
      if (url.origin !== location.origin || !/^https?:$/.test(url.protocol) || samePage(url)) return;
      depart();
    };
    window.addEventListener("click", onClick);

    /* every other cross-document navigation, where the browser exposes them */
    const nav = (window as unknown as { navigation?: EventTarget }).navigation;
    const onNavigate = (ev: Event) => {
      const e = ev as NavigateEvent;
      if (e.destination.sameDocument || e.hashChange || e.downloadRequest !== null) return;
      if (e.navigationType === "reload" || e.navigationType === "traverse") return;
      let url: URL;
      try {
        url = new URL(e.destination.url);
      } catch {
        return;
      }
      if (url.origin !== location.origin || samePage(url)) return;
      depart();
    };
    nav?.addEventListener("navigate", onNavigate);
    /* a navigation the browser gave up on (stopped, blocked, no document): give the page back */
    nav?.addEventListener("navigateerror", hide);

    /* programmatic navigations announce themselves */
    window.addEventListener(NAV_EVENT, depart);

    /* Escape gives the page back while the frost is up */
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && phaseRef.current !== "off") hide();
    };
    window.addEventListener("keydown", onKey);

    /* back to a page the browser kept alive: nothing is loading */
    const onPageShow = (e: PageTransitionEvent) => {
      if (e.persisted) hide();
    };
    window.addEventListener("pageshow", onPageShow);

    return () => {
      clear();
      endArrival();
      window.removeEventListener("click", onClick);
      nav?.removeEventListener("navigate", onNavigate);
      nav?.removeEventListener("navigateerror", hide);
      window.removeEventListener(NAV_EVENT, depart);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pageshow", onPageShow);
    };
  }, []);

  return (
    <div
      data-route-loader
      aria-hidden={phase === "off"}
      className={`route-loader ${phase === "on" ? "is-on" : phase === "out" ? "is-out" : ""} ${drawn ? "has-anim" : ""}`}
    >
      {phase !== "off" && (
        <LottieLoader
          src="/lottie/color-loader.json"
          tint="white"
          size={170}
          className="route-loader__anim"
          onReady={() => {
            setDrawn(true);
            onAnimReady.current();
          }}
        />
      )}
    </div>
  );
}
