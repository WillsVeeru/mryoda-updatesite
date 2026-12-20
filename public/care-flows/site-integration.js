/* The enclosing Mr Yoda layout supplies the approved header and footer. */
(() => {
  const accountContext = new URLSearchParams(location.search).get("site-account") === "1";
  if (accountContext) document.documentElement.dataset.siteAccount = "true";
  if (/^[0-8]$/.test(document.body.dataset.page || "")) document.documentElement.dataset.doctorFlow = "true";
  // Match the main site's ArrowRight SVG, including content rendered later.
  const arrow = (direction = "right") => {
    const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    icon.setAttribute("viewBox", "0 0 24 24");
    icon.setAttribute("fill", "none");
    icon.setAttribute("stroke", "currentColor");
    icon.setAttribute("stroke-width", "2");
    icon.setAttribute("aria-hidden", "true");
    icon.setAttribute("focusable", "false");
    icon.classList.add("site-flow-arrow");
    if (direction === "left") icon.classList.add("site-flow-arrow-back");
    icon.innerHTML = '<path d="M5 12h14M13 6l6 6-6 6" stroke-linecap="round" stroke-linejoin="round"/>';
    return icon;
  };
  const normalizeArrows = () => {
    document.querySelectorAll(".material-symbols-outlined").forEach(element => {
      const name = element.textContent.trim();
      if (!["arrow_forward", "arrow_back"].includes(name)) return;
      const icon = arrow(name === "arrow_back" ? "left" : "right");
      element.classList.forEach(name => { if (name !== "material-symbols-outlined") icon.classList.add(name); });
      element.replaceWith(icon);
    });
    document.querySelectorAll("a, button, [role='button']").forEach(control => {
      const walker = document.createTreeWalker(control, NodeFilter.SHOW_TEXT);
      const nodes = [];
      while (walker.nextNode()) {
        if (/[→←]/.test(walker.currentNode.textContent) && !walker.currentNode.parentElement.closest("svg, script, style")) nodes.push(walker.currentNode);
      }
      nodes.forEach(node => {
        const fragment = document.createDocumentFragment();
        node.textContent.split(/([→←])/).forEach(part => fragment.append(/[→←]/.test(part) ? arrow(part === "←" ? "left" : "right") : document.createTextNode(part)));
        node.replaceWith(fragment);
      });
    });
  };
  window.addEventListener("DOMContentLoaded", () => {
    normalizeArrows();
    new MutationObserver(normalizeArrows).observe(document.body, { childList: true, subtree: true });
  });
  if (window.parent === window) return;
  const send = data => window.parent.postMessage(data, window.location.origin);
  if (document.body.dataset.page === "0") {
    const hasScrollableAncestor = (target, delta) => {
      for (let element = target instanceof Element ? target : null; element && element !== document.body; element = element.parentElement) {
        const style = getComputedStyle(element);
        if (!/(auto|scroll|overlay)/.test(style.overflowY) || element.scrollHeight <= element.clientHeight + 1) continue;
        if (delta < 0 ? element.scrollTop > 0 : element.scrollTop + element.clientHeight < element.scrollHeight - 1) return true;
      }
      return false;
    };
    document.addEventListener("wheel", event => {
      if (event.defaultPrevented || Math.abs(event.deltaY) < Math.abs(event.deltaX) || document.querySelector("dialog[open]") || hasScrollableAncestor(event.target, event.deltaY)) return;
      event.preventDefault();
      send({ type: "care-flow:scroll-input", deltaY: event.deltaY });
    }, { passive: false });
    let touchY = null;
    document.addEventListener("touchstart", event => { touchY = event.touches.length === 1 ? event.touches[0].clientY : null; }, { passive: true });
    document.addEventListener("touchmove", event => {
      if (event.touches.length !== 1 || touchY === null || document.querySelector("dialog[open]")) { touchY = null; return; }
      const nextY = event.touches[0].clientY;
      const deltaY = touchY - nextY;
      touchY = nextY;
      if (Math.abs(deltaY) < 1 || hasScrollableAncestor(event.target, deltaY)) return;
      event.preventDefault();
      send({ type: "care-flow:scroll-input", deltaY, immediate: true });
    }, { passive: false });
  }
  const accountRoute = href => send({ type: "care-flow:account-route", href });
  const accountLinks = {
    Profile: "/account/", Orders: "/account/orders/medicines/", Appointments: "/account/appointments/",
    Reports: "/account/reports/", Payments: "/account/transactions/", Family: "/account/family/", Addresses: "/account/addresses/",
  };
  document.addEventListener("click", event => {
    const link = event.target.closest("a");
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target === "_blank" || link.hasAttribute("download")) return;
    const target = new URL(link.href, location.href);
    if (target.origin !== location.origin) return;
    const name = target.pathname.split("/").pop();
    let href = name === "my-appointments.html" ? "/account/appointments/" : name === "orders.html" ? "/account/orders/medicines/" : null;
    if (link.matches('.crumbs a[data-care-home]')) href = '/find-doctors/';
    if (name === "appointment-details.html") href = "/account/appointments/details/?id=" + encodeURIComponent(target.searchParams.get("id") || "");
    if (link.closest(".health-rail nav")) href = accountLinks[link.textContent.trim()] || href;
    if (!href && accountContext && /^(find-doctors|all-specialties|doctor-listing|doctor-profile|appointment-booking|patient-selection|checkout-payment|booking-confirmation)\.html$/.test(name)) {
      href = "/find-doctors/?step=" + encodeURIComponent(name + target.search + target.hash);
    }
    if (href) { event.preventDefault(); event.stopImmediatePropagation(); accountRoute(href); }
  }, true);
  let lastRoute = "";
  const syncAccountRoute = () => {
    const name = location.pathname.split("/").pop();
    let href = "";
    if (name === "my-appointments.html" && !accountContext) href = "/account/appointments/";
    if (name === "orders.html" || name === "order-details.html") href = "/account/orders/medicines/";
    if (name === "epaharmacy.html" || name === "website.html") {
      const page = document.body.dataset.page;
      if (page === "orders" && !accountContext) href = "/account/orders/medicines/";
      if (page === "account") href = document.getElementById("accTab-payments")?.classList.contains("active") ? "/account/transactions/" : "/account/addresses/";
      if (accountContext && page && page !== "orders" && page !== "account") href = "/epharmacy/" + location.hash;
    }
    if (href && href !== lastRoute) { lastRoute = href; accountRoute(href); }
  };
  let scheduled = false;
  const size = () => {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      const dialog = document.querySelector("dialog[open]");
      const backdrop = dialog && getComputedStyle(dialog, "::backdrop");
      send({ type: "care-flow:height", height: Math.ceil(document.body.getBoundingClientRect().height), locked: document.body.style.overflow === "hidden" || !!dialog,
        modal: !!dialog, backdropColor: backdrop?.backgroundColor, backdropFilter: backdrop?.backdropFilter });
    });
  };
  window.addEventListener("message", event => {
    if (event.origin !== location.origin || event.source !== parent) return;
    if (event.data?.type === "care-flow:open-cart" && typeof window.scrollToCart === "function") {
      window.scrollToCart();
      return;
    }
    if (accountContext && event.data?.type === "care-flow:order-styles" && typeof event.data.styles === "string") {
      if (typeof event.data.orderId === "string") document.documentElement.dataset.orderTrackId = event.data.orderId;
      let style = document.getElementById("main-account-order-styles");
      if (!style) {
        style = document.createElement("style");
        style.id = "main-account-order-styles";
        document.head.append(style);
        const script = document.createElement("script");
        script.src = "/care-flows/account-orders.js";
        document.head.append(script);
      }
      if (style.textContent !== event.data.styles) style.textContent = event.data.styles;
      document.body.classList.add("mh");
      document.body.dataset.theme = "light";
      return;
    }
    if (event.data?.type !== "care-flow:viewport") return;
    document.documentElement.style.setProperty("--site-vh", `${event.data.height / 100}px`);
    if (Number.isFinite(event.data.width)) document.documentElement.style.setProperty("--site-vw", `${event.data.width / 100}px`);
    document.documentElement.style.setProperty("--site-scroll-top", `${event.data.top}px`);
    if (Number.isFinite(event.data.headerHeight)) document.documentElement.style.setProperty("--site-header-height", `${event.data.headerHeight}px`);
    if (Number.isFinite(event.data.visibleTop)) document.documentElement.style.setProperty("--site-visible-top", `${event.data.visibleTop}px`);
    if (Number.isFinite(event.data.visibleHeight)) document.documentElement.style.setProperty("--site-visible-height", `${event.data.visibleHeight}px`);
    if (Number.isFinite(event.data.dialogLeft)) document.documentElement.style.setProperty("--site-dialog-left", `${event.data.dialogLeft}px`);
    if (event.data.account && /\/(find-doctors|all-specialties|doctor-listing|doctor-profile|appointment-booking|patient-selection|checkout-payment|booking-confirmation)\.html$/.test(location.pathname)) {
      accountRoute("/find-doctors/?step=" + encodeURIComponent(location.pathname.split("/").pop() + location.search + location.hash));
    }
    size();
  });
  window.addEventListener("DOMContentLoaded", () => {
    // Pharmacy order helpers are declared in a later script than its initial hash router.
    if (accountContext && location.hash === "#orders" && document.body.dataset.page !== "orders" && typeof window.goToOrders === "function") window.goToOrders();
    syncAccountRoute();
    new MutationObserver(syncAccountRoute).observe(document.body, { attributes: true, attributeFilter: ["data-page"], childList: true, subtree: true });
    new ResizeObserver(size).observe(document.body);
    new MutationObserver(size).observe(document.body, { childList: true, subtree: true, attributes: true });
    document.addEventListener("load", size, true);
    send({ type: "care-flow:navigate" });
    size();
  });
  window.scrollTo = (left, top) => send({ type: "care-flow:scroll", top: typeof left === "object" ? (left.top || 0) : (top || 0) });
})();
