/* Inline boot script for the route loader (see components/marketing/RouteLoader.tsx).
   Runs first thing in <body>, before any content is parsed: if the previous page
   in this tab left the navigation flag moments ago and referred us here, the
   document root is marked so the frosted overlay is already showing on the very
   first paint, before React has hydrated. Plain module (not a client component)
   so the server layout can inline it. */
export const NAV_FLAG = "mryoda_nav";
export const NAV_ATTR = "data-nav";
const NAV_MAX_AGE_MS = 15000;
/* the mark drops itself after this long: if the page's JavaScript never runs the
   frost still clears; once RouteLoader is live its own class keeps the overlay up */
const NAV_SELF_CLEAR_MS = 4000;

export const ROUTE_LOADER_BOOT = `(function(){try{var k="${NAV_FLAG}",t=+sessionStorage.getItem(k)||0;sessionStorage.removeItem(k);if(!t||Date.now()-t>${NAV_MAX_AGE_MS})return;var r=document.referrer;if(!r||new URL(r).origin!==location.origin)return;var h=document.documentElement;h.setAttribute("${NAV_ATTR}","");setTimeout(function(){h.removeAttribute("${NAV_ATTR}")},${NAV_SELF_CLEAR_MS})}catch(e){}})();`;

/* Programmatic navigations (router.push, location.href) call this first so the
   overlay shows; RouteLoader listens for the event. Safe to call anywhere. */
export const NAV_EVENT = "mryoda:navigate";
export function beginNavigation() {
  try {
    window.dispatchEvent(new Event(NAV_EVENT));
  } catch {
    /* ignore */
  }
}
