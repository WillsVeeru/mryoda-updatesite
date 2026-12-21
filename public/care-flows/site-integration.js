/* The enclosing Mr Yoda layout supplies the approved header and footer. */
(() => {
  const accountContext = new URLSearchParams(location.search).get("site-account") === "1";
  if (accountContext) document.documentElement.dataset.siteAccount = "true";
  if (/^[0-8]$/.test(document.body.dataset.page || "")) document.documentElement.dataset.doctorFlow = "true";
  // Use the enclosing site's font faces in both embedded journeys. Keeping the
  // face URLs absolute lets the iframe load the same optimized files as Next.
  const adoptSiteFont = () => {
    if (window.parent === window) return;
    try {
      const rules = [];
      for (const sheet of window.parent.document.styleSheets) {
        try {
          for (const rule of sheet.cssRules) {
            if (rule.type !== CSSRule.FONT_FACE_RULE || !/font-family:\s*["']?Poppins/i.test(rule.cssText)) continue;
            rules.push(rule.cssText.replace(/url\(["']?([^"')]+)["']?\)/g, (_, path) => `url("${new URL(path, sheet.href || window.parent.location.href).href}")`));
          }
        } catch { /* Cross-origin sheets cannot be read. */ }
      }
      if (!rules.length) return;
      const style = document.createElement("style");
      style.id = "site-flow-font";
      style.textContent = rules.join("\n") + '\n:root{--font-sans:Poppins,system-ui,sans-serif;--font-poppins:Poppins}html,body,button,input,select,textarea{font-family:Poppins,system-ui,sans-serif!important}';
      document.head.append(style);
    } catch { /* Standalone flow keeps its own fallback font. */ }
  };
  const GLYPHS = {
    search:'<circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/>',search_off:'<circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5M3 3l18 18"/>',
    close:'<path d="M5 5l14 14M19 5 5 19"/>',check:'<path d="m4 12 5 5L20 6"/>',check_circle:'<circle cx="12" cy="12" r="9"/><path d="m7.5 12 3 3 6-6"/>',verified:'<path d="m12 2 2.4 2 3.1-.2.9 3 2.6 1.7-1.1 2.9 1.1 2.9-2.6 1.7-.9 3-3.1-.2L12 22l-2.4-2-3.1.2-.9-3L3 15.5l1.1-2.9L3 9.7 5.6 8l.9-3 3.1.2z"/><path d="m8 12 2.5 2.5L16 9"/>',
    chevron_right:'<path d="m9 5 7 7-7 7"/>',expand_more:'<path d="m5 9 7 7 7-7"/>',undo:'<path d="M8 8 3 12l5 4M3 12h11a6 6 0 0 1 0 12"/>',autorenew:'<path d="M20 7V3l-4 4M4 17v4l4-4M20 7a8 8 0 0 0-13-2M4 17a8 8 0 0 0 13 2"/>',progress_activity:'<circle cx="12" cy="12" r="9" stroke-dasharray="35 18"/>',
    upload_file:'<path d="M7 2h7l5 5v14a1 1 0 0 1-1 1H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM14 2v5h5M12 18V10m-3 3 3-3 3 3"/>',add_a_photo:'<path d="M4 8h4l2-3h6l2 3h2v12H4zM12 11v6m-3-3h6M3 3v4m-2-2h4"/>',description:'<path d="M6 2h8l4 4v16H6zM14 2v5h4M9 12h6M9 16h6"/>',prescriptions:'<path d="M6 2h8l4 4v16H6zM14 2v5h4M12 11v7M8.5 14.5h7"/>',receipt_long:'<path d="M5 2h14v20l-2-2-2 2-3-2-3 2-2-2-2 2zM8 7h8M8 11h8M8 15h5"/>',
    shopping_cart:'<path d="M2 4h2l2.3 11h12.5l2.2-8H5M8 20h.01M18 20h.01"/>',shopping_bag:'<path d="M4 8h16l-1 13H5zM8 9V6a4 4 0 0 1 8 0v3"/>',inventory_2:'<path d="M3 7h18v14H3zM2 3h20v4H2zM10 11h4"/>',package_2:'<path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10"/>',
    local_shipping:'<path d="M2 5h12v12H2zM14 9h4l4 4v4h-8zM6 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM18 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z"/>',two_wheeler:'<circle cx="5" cy="18" r="3"/><circle cx="19" cy="18" r="3"/><path d="M5 18h5l3-8h4l2 8M10 18h4M13 10l-2-3h3"/>',storefront:'<path d="M3 9 5 3h14l2 6M3 9v12h18V9M3 9c0 3 4 3 4 0 0 3 5 3 5 0 0 3 5 3 5 0 0 3 4 3 4 0M9 21v-7h6v7"/>',
    medication:'<rect x="3" y="7" width="18" height="10" rx="5"/><path d="m8 15 8-6"/>',medical_services:'<rect x="3" y="6" width="18" height="16" rx="2"/><path d="M9 6V3h6v3M12 10v8M8 14h8"/>',stethoscope:'<path d="M5 3v7a5 5 0 0 0 10 0V3M3 3h4M13 3h4M10 15v2a4 4 0 0 0 8 0v-2M18 15a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z"/>',
    cardiology:'<path d="M20 5a5 5 0 0 0-8 0 5 5 0 0 0-8 0c-3 4 0 8 8 15 8-7 11-11 8-15zM3 12h5l2-3 3 6 2-3h6"/>',favorite:'<path d="M20 5a5 5 0 0 0-8 0 5 5 0 0 0-8 0c-3 4 0 8 8 15 8-7 11-11 8-15z"/>',vital_signs:'<path d="M2 12h4l2-5 4 10 3-7 2 2h5"/>',bloodtype:'<path d="M12 2c4 6 7 10 7 14a7 7 0 0 1-14 0c0-4 3-8 7-14z"/>',
    dentistry:'<path d="M6 3c-3 0-4 3-3 7l3 10c1 2 3 2 4 0l2-6 2 6c1 2 3 2 4 0l3-10c1-4 0-7-3-7-2 0-4 2-6 2S8 3 6 3z"/>',pulmonology:'<path d="M12 3v10M10 8c-4-1-7 2-7 6v5c0 2 2 3 4 2 3-2 3-5 3-8zM14 8c4-1 7 2 7 6v5c0 2-2 3-4 2-3-2-3-5-3-8z"/>',gastroenterology:'<path d="M12 3v6c0 2 5 1 6 4 2 4-2 8-7 8-6 0-8-4-7-8 1-3 4-4 8-4"/>',rheumatology:'<path d="M7 3v8M17 3v8M4 8h6M14 8h6M7 11c-2 2-3 4-3 6a4 4 0 0 0 8 0M17 11c2 2 3 4 3 6a4 4 0 0 1-8 0"/>',elderly:'<circle cx="12" cy="5" r="2"/><path d="M12 7v7l-4 3M12 10l4 3M12 14l4 7M8 17l-2 4"/>',
    person:'<circle cx="12" cy="8" r="4"/><path d="M4 22a8 8 0 0 1 16 0"/>',logout:'<path d="M10 3H4v18h6M14 7l5 5-5 5M8 12h11"/>',location_on:'<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="2.5"/>',call:'<path d="M4 2h5l2 5-3 2a16 16 0 0 0 7 7l2-3 5 2v5a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2z"/>',mail:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m2 6 10 8L22 6"/>',chat:'<path d="M3 4h18v14H9l-6 4zM7 9h10M7 13h7"/>',support_agent:'<circle cx="12" cy="12" r="5"/><path d="M4 12V9a8 8 0 0 1 16 0v3M4 12v5h3v-5zM20 12v5h-3v-5z"/>',
    lock:'<rect x="4" y="10" width="16" height="12" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',fingerprint:'<path d="M5 11a7 7 0 0 1 14 0M8 12a4 4 0 0 1 8 0v3M12 12v7M5 15c0 3 1 5 2 6M19 15c0 3-1 5-2 6"/>',shield_with_heart:'<path d="M12 2 20 5v6c0 5-3 9-8 11-5-2-8-6-8-11V5zM12 16l-3-3a2 2 0 0 1 3-3 2 2 0 0 1 3 3z"/>',
    payments:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M15 15h4"/>',credit_card:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M5 15h5"/>',account_balance_wallet:'<path d="M4 4h16v16H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM4 8h18v9h-8a3 3 0 0 1 0-6h8M15 14h.01"/>',savings:'<circle cx="12" cy="12" r="9"/><path d="M15 8c-4-2-7 0-7 2 0 3 7 1 7 4 0 2-3 4-7 2M12 5v14"/>',workspace_premium:'<circle cx="12" cy="9" r="6"/><path d="m8 14-2 8 6-3 6 3-2-8"/>',
    schedule:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',help:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 4 3c-1 1-1 2-1 3M12 18h.01"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7h.01"/>',warning:'<path d="M12 3 2 21h20zM12 9v5M12 18h.01"/>',
    delete:'<path d="M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7"/>',tune:'<path d="M3 6h18M3 12h18M3 18h18M8 3v6M16 9v6M10 15v6"/>',radio_button_unchecked:'<circle cx="12" cy="12" r="9"/>',
    apps:'<rect x="3" y="3" width="4" height="4" rx="1"/><rect x="10" y="3" width="4" height="4" rx="1"/><rect x="17" y="3" width="4" height="4" rx="1"/><rect x="3" y="10" width="4" height="4" rx="1"/><rect x="10" y="10" width="4" height="4" rx="1"/><rect x="17" y="10" width="4" height="4" rx="1"/><rect x="3" y="17" width="4" height="4" rx="1"/><rect x="10" y="17" width="4" height="4" rx="1"/><rect x="17" y="17" width="4" height="4" rx="1"/>',
    my_location:'<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 1v4M12 19v4M1 12h4M19 12h4"/>',handshake:'<path d="m2 9 5-5 4 2 3-2 8 5-5 9-4-2-4 2zM8 11l5 5M11 8l6 5"/>',sell:'<path d="M3 3h10l8 8-10 10-8-8zM8 8h.01"/>',pending:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>'
  };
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
    document.querySelectorAll(".material-symbols-outlined:not([data-site-svg])").forEach(element => {
      const name = element.textContent.trim();
      if (!/^[a-z_0-9]+$/.test(name)) return;
      const icon = name === "arrow_forward" || name === "arrow_back" ? arrow(name === "arrow_back" ? "left" : "right") : document.createElementNS("http://www.w3.org/2000/svg", "svg");
      if (name !== "arrow_forward" && name !== "arrow_back") {
        icon.setAttribute("viewBox", "0 0 24 24");icon.setAttribute("fill", "none");icon.setAttribute("stroke", "currentColor");icon.setAttribute("stroke-width", "1.8");icon.setAttribute("stroke-linecap", "round");icon.setAttribute("stroke-linejoin", "round");icon.setAttribute("aria-hidden", "true");icon.innerHTML = GLYPHS[name] || GLYPHS.info;
      }
      icon.dataset.siteSvg = "true";
      icon.classList.add("material-symbols-outlined", "site-flow-icon");
      element.classList.forEach(className => { if (className !== "material-symbols-outlined") icon.classList.add(className); });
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
    adoptSiteFont();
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
    Profile: "/account/", Orders: "/account/orders/medicines/", Appointments: "/account/appointments/", Prescriptions: "/account/prescriptions/",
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
