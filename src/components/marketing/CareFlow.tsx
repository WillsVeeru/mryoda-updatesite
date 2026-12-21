"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { CareEmergencyNotice, useCareEmergency } from "./CareEmergencyNotice";

/** Keep the approved standalone flow styles isolated from the main site. */
export function CareFlow({ entry, title, account = false, accountOrderStyles, landingHero }: { entry: string; title: string; account?: boolean; accountOrderStyles?: string; landingHero?: ReactNode }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const host = useRef<HTMLElement>(null);
  const doctorFlow = !account && entry === "find-doctors.html";
  const emergency = useCareEmergency(doctorFlow);
  const [showLandingHero, setShowLandingHero] = useState(!!landingHero);
  const router = useRouter();
  const accountEntry = new URL(entry, "https://care.invalid/");
  if (account) accountEntry.searchParams.set("site-account", "1");
  const source = `${accountEntry.pathname.slice(1)}${accountEntry.search}${accountEntry.hash}`;

  useEffect(() => {
    const originalOverflow = document.documentElement.style.overflow;
    const overlay = document.createElement("div");
    overlay.setAttribute("aria-hidden", "true");
    overlay.dataset.careModalBackdrop = "true";
    Object.assign(overlay.style, { position: "fixed", inset: "0", zIndex: "2147483646", display: "none" });
    document.body.append(overlay);
    let flowModal = false;
    const syncOverlay = () => {
      const bounds = frame.current?.getBoundingClientRect();
      if (!bounds || !flowModal) return;
      const left = Math.max(0, bounds.left), right = Math.min(window.innerWidth, bounds.right);
      const top = Math.max(0, bounds.top), bottom = Math.min(window.innerHeight, bounds.bottom);
      overlay.style.clipPath = `polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${left}px ${top}px, ${left}px ${bottom}px, ${right}px ${bottom}px, ${right}px ${top}px, ${left}px ${top}px)`;
    };
    const pharmacyQuery = !account && entry === "epaharmacy.html" ? new URLSearchParams(window.location.search).get("q")?.trim() : "";
    if (pharmacyQuery && frame.current) {
      frame.current.src = `/care-flows/epaharmacy.html?q=${encodeURIComponent(pharmacyQuery)}#shop`;
    } else if (!account && entry === "epaharmacy.html" && /^#(shop|cart|checkout|rx|help|login|orders|account|med-\d+)$/.test(window.location.hash) && frame.current) {
      frame.current.src = `/care-flows/epaharmacy.html${window.location.hash}`;
    }
    const step = new URLSearchParams(window.location.search).get("step");
    if (!account && step && frame.current) {
      const target = new URL(step, `${window.location.origin}/care-flows/`);
      const allowed = /\/(find-doctors|all-specialties|doctor-listing|doctor-profile|appointment-booking|patient-selection|checkout-payment|booking-confirmation)\.html$/;
      if (target.origin === window.location.origin && target.pathname.startsWith("/care-flows/") && allowed.test(target.pathname)) frame.current.src = target.href;
    }
    const receive = (event: MessageEvent) => {
      if (event.origin !== window.location.origin || event.source !== frame.current?.contentWindow) return;
      if (event.data?.type === "care-flow:account-route" && typeof event.data.href === "string") {
        const target = new URL(event.data.href, window.location.origin);
        const allowed = new Set(["/account/", "/account/appointments/", "/account/prescriptions/", "/account/orders/medicines/", "/account/orders/medicines/track/", "/account/reports/", "/account/transactions/", "/account/family/", "/account/addresses/", "/find-doctors/", "/epharmacy/"]);
        if (target.origin === window.location.origin && (allowed.has(target.pathname) || target.pathname === "/account/appointments/details/")) router.push(target.pathname + target.search + target.hash);
      }
      if (event.data?.type === "care-flow:scroll-input" && doctorFlow && Number.isFinite(event.data.deltaY)) {
        const hostWindow = window as unknown as { scrollY: number; lenis?: { targetScroll?: number; scrollTo: (target: number, options?: { immediate?: boolean }) => void } };
        if (hostWindow.lenis) hostWindow.lenis.scrollTo(Math.max(0, (hostWindow.lenis.targetScroll ?? window.scrollY) + event.data.deltaY), { immediate: event.data.immediate === true });
        else {
          const scroller = document.scrollingElement;
          if (scroller) scroller.scrollTop = Math.max(0, Math.min(scroller.scrollHeight - window.innerHeight, scroller.scrollTop + event.data.deltaY));
        }
        return;
      }
      if (event.data?.type === "care-flow:height" && Number.isFinite(event.data.height)) {
        flowModal = !!event.data.modal;
        overlay.style.display = flowModal ? "block" : "none";
        overlay.style.backgroundColor = event.data.backdropColor || "#17362d66";
        overlay.style.backdropFilter = event.data.backdropFilter || "none";
        if (frame.current) {
          frame.current.style.position = flowModal ? "relative" : "";
          frame.current.style.zIndex = flowModal ? "2147483647" : "";
        }
        syncOverlay();
        const visibleHeight = event.data.locked ? window.innerHeight - (frame.current?.getBoundingClientRect().top ?? 0) : 0;
        const nextHeight = `${Math.ceil(Math.max(300, event.data.height, visibleHeight))}px`;
        const resized = frame.current!.style.height !== nextHeight;
        frame.current!.style.height = nextHeight;
        document.documentElement.style.overflow = event.data.locked ? "hidden" : originalOverflow;
        if (resized) requestAnimationFrame(viewport);
      }
      if (event.data?.type === "care-flow:navigate") {
        if (!account) frame.current?.scrollIntoView({ block: "start" });
      }
      if (event.data?.type === "care-flow:scroll" && Number.isFinite(event.data.top)) {
        if (account && event.data.top === 0) {
          window.scrollTo({ top: 0 });
          return;
        }
        const headerOffset = account ? (document.querySelector("header")?.offsetHeight ?? 76) + 24 : 0;
        const anchor = frame.current;
        window.scrollTo({ top: Math.max(0, window.scrollY + (anchor?.getBoundingClientRect().top ?? 0) + event.data.top - headerOffset) });
      }
    };
    const viewport = () => {
      syncOverlay();
      const bounds = frame.current?.getBoundingClientRect();
      const header = document.querySelector("header");
      const headerHeight = header?.offsetHeight ?? 76;
      const headerBottom = Math.max(0, header?.getBoundingClientRect().bottom ?? 0);
      host.current?.style.setProperty("--care-header-height", `${headerHeight}px`);
      const visibleTop = Math.max(0, headerBottom - (bounds?.top ?? 0));
      const visibleBottom = Math.min(bounds?.height ?? window.innerHeight, window.innerHeight - (bounds?.top ?? 0));
      // Keep desktop filters aligned in this scroll event. Waiting for a
      // postMessage round trip makes the embedded panel lag and jump on reversal.
      const flowRoot = doctorFlow ? frame.current?.contentDocument?.documentElement : null;
      if (flowRoot) {
        const headerPillWidth = document.querySelector(".site-header-pill")?.getBoundingClientRect().width;
        const filterViewport = {
          "--care-filter-visible-top": `${visibleTop}px`,
          "--care-filter-viewport-height": `${Math.max(0, window.innerHeight - headerBottom)}px`,
          ...(headerPillWidth ? { "--care-content-width": `${headerPillWidth}px` } : {}),
        };
        for (const [property, value] of Object.entries(filterViewport)) {
          if (flowRoot.style.getPropertyValue(property) !== value) flowRoot.style.setProperty(property, value);
        }
      }
      frame.current?.contentWindow?.postMessage({
        type: "care-flow:viewport",
        account,
        height: window.innerHeight,
        width: window.innerWidth,
        top: Math.max(0, -(bounds?.top ?? 0)),
        headerHeight,
        visibleTop,
        visibleHeight: Math.max(0, visibleBottom - visibleTop),
        dialogLeft: account ? Math.max(0, window.innerWidth / 2 - (bounds?.left ?? 0)) : undefined,
      }, window.location.origin);
    };
    window.addEventListener("message", receive);
    const openMedicineCart = () => frame.current?.contentWindow?.postMessage({ type: "care-flow:open-cart" }, window.location.origin);
    window.addEventListener("care-flow:open-cart", openMedicineCart);
    window.addEventListener("resize", viewport);
    window.addEventListener("scroll", viewport, { passive: true });
    const header = document.querySelector("header");
    const headerObserver = new ResizeObserver(viewport);
    if (header) headerObserver.observe(header);
    const loaded = () => {
      if (landingHero) {
        const document = frame.current?.contentDocument;
        const hero = document?.querySelector<HTMLElement>(".hero-home");
        if (hero) hero.style.display = "none";
        setShowLandingHero(!!hero);
      }
      viewport();
      if (accountOrderStyles) frame.current?.contentWindow?.postMessage({ type: "care-flow:order-styles", styles: accountOrderStyles, orderId: entry.includes("order-track=1") ? new URLSearchParams(window.location.search).get("id") : undefined }, window.location.origin);
    };
    const element = frame.current;
    element?.addEventListener("load", loaded);
    loaded();
    return () => {
      window.removeEventListener("message", receive);
      window.removeEventListener("care-flow:open-cart", openMedicineCart);
      window.removeEventListener("resize", viewport);
      window.removeEventListener("scroll", viewport);
      element?.removeEventListener("load", loaded);
      headerObserver.disconnect();
      overlay.remove();
      document.documentElement.style.overflow = originalOverflow;
    };
  }, [account, entry, router, accountOrderStyles, doctorFlow, landingHero]);

  return (
    <main ref={host} data-canvas={account ? undefined : "white"} style={doctorFlow && !showLandingHero && !emergency ? { marginTop: "calc(-1 * var(--care-header-height, 76px))" } : undefined}>
      {showLandingHero && landingHero}
      {doctorFlow && !showLandingHero && emergency && <CareEmergencyNotice active />}
      <iframe
        ref={frame}
        id={doctorFlow && landingHero ? "home-search" : undefined}
        src={`/care-flows/${source}`}
        title={title}
        inert={doctorFlow && emergency}
        style={{ display: doctorFlow && emergency ? "none" : "block", width: accountOrderStyles ? "calc(100% + 80px)" : "100%", marginInline: accountOrderStyles ? "-40px" : undefined, minHeight: "100svh", border: 0, background: "transparent", scrollMarginTop: doctorFlow && landingHero ? "calc(var(--care-header-height, 76px) + 16px)" : undefined }}
      />
    </main>
  );
}
