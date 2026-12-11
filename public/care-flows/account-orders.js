/* Apply the main account order structure while retaining pharmacy actions and data. */
(() => {
  const element = (tag, className, children = []) => {
    const node = document.createElement(tag);
    node.className = className;
    children.filter(Boolean).forEach(child => node.append(child));
    return node;
  };
  const row = (...children) => element("div", "oc-row", children);
  // Named demonstration orders; leave customer-created orders unchanged.
  const demoMembers = { "MY-84920": "Shali", "MY-84715": "Arjun Kumar", "MY-84502": "Priya Kumar", "MY-84110": "Raghav Kumar" };
  if (typeof orders !== "undefined") {
    orders.forEach(order => { if (demoMembers[order.id] && !order.name) order.name = demoMembers[order.id]; });
    if (Object.keys(demoMembers).every(id => orders.some(order => order.id === id)) && !orders.some(order => order.id === "MY-83876")) {
      orders.push({ id: "MY-83876", name: "Shali", date: "18 Nov, 10:30 AM", items: ["Dolo 650mg Tablet × 1"], total: 30, status: "Cancelled", step: 1, partner: null, cancelReason: "No longer required" });
    }
    orders.forEach(order => {
      if (!(demoMembers[order.id] || order.id === "MY-83876")) return;
      const tax = Math.max(0, order.total - Math.round(order.total / 1.12));
      order.paymentBreakdown ||= { subtotal: order.total - tax, delivery: 0, discount: 0, taxes: tax };
      order.pay ||= "UPI";
      order.paymentStatus ||= order.status === "Cancelled" ? "No charge" : "Paid";
      if (order.status !== "Cancelled") {
        order.transactionId ||= `TXN_${order.id.replace(/\D/g, "")}`;
        order.paidAt ||= order.date;
      }
    });
    goToOrders();
  }
  const stylePill = status => {
    if (!status || status.dataset.accountPill) return;
    status.dataset.accountPill = "true";
    const text = status.textContent.trim();
    const cancelled = /cancel/i.test(text);
    const complete = /^(delivered|completed)$/i.test(text);
    const live = !cancelled && !complete && !/placed|booked/i.test(text);
    const color = cancelled ? "var(--st-attention)" : complete ? "var(--st-optimal)" : /out for/i.test(text) ? "#3F7FC1" : live ? "var(--st-fine)" : "#7A8A9E";
    status.classList.add("oc-status");
    status.style.setProperty("--sc", color);
    const marker = complete ? document.createElementNS("http://www.w3.org/2000/svg", "svg") : element("span", live ? "oc-live" : "oc-dot");
    marker.setAttribute("aria-hidden", "true");
    if (complete) {
      marker.setAttribute("viewBox", "0 -960 960 960");
      marker.setAttribute("fill", "currentColor");
      marker.setAttribute("class", "sl-ic oc-status-ic");
      marker.innerHTML = '<path d="m424-408-86-86q-11-11-28-11t-28 11q-11 11-11 28t11 28l114 114q12 12 28 12t28-12l226-226q11-11 11-28t-11-28q-11-11-28-11t-28 11L424-408Zm56 328q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Z"/>';
    }
    status.replaceChildren(marker, document.createTextNode(complete ? "Completed" : cancelled ? "Cancelled" : text));
  };
  let selectedStatus = "all";
  let selectedMember = "all";
  const filterOrders = root => {
    const list = root.querySelector(".orders-page-rows");
    if (!list) return;
    let filters = root.querySelector(".medicine-order-filters");
    if (!filters) {
      filters = element("div", "ord-filters medicine-order-filters");
      const group = element("div", "ord-fgroup");
      group.setAttribute("role", "tablist");
      group.setAttribute("aria-label", "Filter by status");
      [["all", "All"], ["pending", "Ongoing"], ["completed", "Completed"], ["cancelled", "Cancelled"]].forEach(([value, label]) => {
        const button = element("button", "ord-fbtn");
        button.type = "button";
        button.textContent = label;
        button.dataset.orderStatus = value;
        button.setAttribute("role", "tab");
        button.addEventListener("click", () => { selectedStatus = value; filterOrders(root); });
        group.append(button);
      });
      filters.append(group);
      const member = element("details", "ord-member medicine-member-menu");
      const icon = (className, paths) => {
        const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("viewBox", "0 0 24 24");
        svg.setAttribute("fill", "none");
        svg.setAttribute("stroke", "currentColor");
        svg.setAttribute("stroke-width", "1.6");
        svg.setAttribute("stroke-linecap", "round");
        svg.setAttribute("stroke-linejoin", "round");
        svg.setAttribute("class", className);
        svg.setAttribute("aria-hidden", "true");
        svg.innerHTML = paths;
        return svg;
      };
      const select = document.createElement("select");
      select.setAttribute("aria-label", "Filter by family member");
      select.hidden = true;
      select.setAttribute("aria-hidden", "true");
      select.tabIndex = -1;
      select.addEventListener("change", () => { selectedMember = select.value; member.open = false; filterOrders(root); });
      const summary = element("summary", "medicine-member-trigger");
      summary.setAttribute("aria-label", "Filter by family member");
      summary.setAttribute("aria-haspopup", "listbox");
      const label = element("span", "medicine-member-label");
      label.textContent = "All members";
      summary.append(
        icon("ord-member-ic", '<circle cx="9" cy="7" r="4"/><path d="M2 21v-3a7 7 0 0 1 14 0v3H2ZM16 3a4 4 0 0 1 0 8M18 14a6 6 0 0 1 4 6v1h-3"/>'),
        label,
        icon("ord-member-chev", '<path d="m6 9 6 6 6-6"/>'),
      );
      const menu = element("div", "medicine-member-options");
      menu.setAttribute("role", "listbox");
      menu.setAttribute("aria-label", "Family members");
      menu.addEventListener("keydown", event => {
        const options = [...menu.querySelectorAll("button")];
        const current = options.indexOf(document.activeElement);
        if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
          event.preventDefault();
          const next = event.key === "Home" ? 0 : event.key === "End" ? options.length - 1 : (current + (event.key === "ArrowDown" ? 1 : -1) + options.length) % options.length;
          options[next]?.focus();
        }
        if (event.key === "Escape") { event.preventDefault(); member.open = false; summary.focus({ preventScroll: true }); }
      });
      member.addEventListener("toggle", () => {
        if (member.open) menu.querySelector("[aria-selected='true']")?.focus({ preventScroll: true });
      });
      summary.addEventListener("keydown", event => {
        if (event.key === "ArrowDown" || event.key === "ArrowUp") { event.preventDefault(); member.open = true; }
        if (event.key === "Escape") { event.preventDefault(); member.open = false; }
      });
      member.append(summary, select, menu);
      filters.append(member);
      root.querySelector(".pg-head").after(filters);
    }
    filters.querySelectorAll(".ord-fgroup button").forEach(button => {
      const active = button.dataset.orderStatus === selectedStatus;
      button.classList.toggle("is-on", active);
      button.setAttribute("aria-selected", String(active));
    });
    const cards = [...list.querySelectorAll(".ord-card")];
    const names = [...new Set(cards.map(card => card.dataset.orderMember).filter(Boolean))];
    const select = filters.querySelector("select");
    const signature = JSON.stringify(names);
    if (select.dataset.members !== signature) {
      select.dataset.members = signature;
      const option = (value, label) => {
        const node = document.createElement("option");
        node.value = value;
        node.textContent = label;
        return node;
      };
      select.replaceChildren(option("all", "All members"), ...names.map(name => option(name, name)));
      const menu = filters.querySelector(".medicine-member-options");
      menu.replaceChildren(...[...select.options].map(option => {
        const button = element("button", "medicine-member-option");
        button.type = "button";
        button.setAttribute("role", "option");
        button.dataset.member = option.value;
        const avatar = element("span", "medicine-member-avatar");
        avatar.setAttribute("aria-hidden", "true");
        if (option.value === "all") avatar.append(filters.querySelector(".ord-member-ic").cloneNode(true));
        else avatar.textContent = option.textContent.split(/\s+/).slice(0, 2).map(word => word[0]).join("").toUpperCase();
        const text = element("span", "medicine-member-option-label");
        text.textContent = option.textContent;
        const check = element("span", "medicine-member-check");
        check.setAttribute("aria-hidden", "true");
        check.textContent = "✓";
        button.append(avatar, text, check);
        button.addEventListener("click", () => {
          selectedMember = option.value;
          filters.querySelector(".medicine-member-menu").open = false;
          filterOrders(root);
          filters.querySelector("summary").focus({ preventScroll: true });
        });
        return button;
      }));
    }
    if (selectedMember !== "all" && !names.includes(selectedMember)) selectedMember = "all";
    select.value = selectedMember;
    const label = filters.querySelector(".medicine-member-label");
    const selectedLabel = select.selectedOptions[0].textContent;
    if (label.textContent !== selectedLabel) label.textContent = selectedLabel;
    filters.querySelectorAll(".medicine-member-option").forEach(button => button.setAttribute("aria-selected", String(button.dataset.member === selectedMember)));
    cards.forEach(card => {
      card.hidden = (selectedStatus !== "all" && card.dataset.orderStatus !== selectedStatus) || (selectedMember !== "all" && card.dataset.orderMember !== selectedMember);
    });
    let empty = list.querySelector(".ord-none");
    if (!empty) {
      empty = element("div", "ord-none");
      empty.textContent = "No orders match these filters.";
      empty.setAttribute("role", "status");
      list.append(empty);
    }
    empty.hidden = cards.some(card => !card.hidden);
  };
  document.addEventListener("click", event => {
    document.querySelectorAll(".medicine-member-menu[open]").forEach(menu => { if (!menu.contains(event.target)) menu.open = false; });
  });
  const enhanceDetails = (root, order) => {
    const layout = root.querySelector(".cart-layout");
    const itemsBox = layout?.querySelector(".ord-detail-box");
    if (!itemsBox || layout.dataset.accountDetails) return;
    layout.dataset.accountDetails = "true";
    if (!order) return;
    const text = (tag, className, value) => { const node = element(tag, className); node.textContent = value; return node; };
    const itemPanel = layout.querySelector(".cp-list-card");
    const itemHead = itemPanel.querySelector(".ord-items-head");
    itemHead.replaceChildren(text("span", "medicine-detail-label", "Member"), text("strong", "medicine-detail-value", order.memberName || order.patientName || order.name || "—"));
    const items = element("ul", "medicine-details-items");
    order.items.forEach(entry => {
      const parts = entry.split(/\s*×\s*/);
      const name = parts[0];
      const words = name.split(/[\s-]+/).filter(word => /^[A-Za-z]/.test(word));
      const initials = words.length > 1 ? words.slice(0, 2).map(word => word[0]).join("") : (words[0] || name).slice(0, 2);
      const thumb = text("span", "medicine-details-thumb", initials.toUpperCase());
      thumb.setAttribute("aria-hidden", "true");
      items.append(element("li", "medicine-details-item", [thumb, element("div", "oc-col", [text("strong", "medicine-details-item-name", name), text("span", "medicine-details-item-quantity", `Qty ${parts[1] || 1}`)])]));
    });
    itemsBox.replaceChildren(items);
    const address = orderAddr(order);
    const addressPanel = element("section", "medicine-booking-timeline medicine-delivery-address");
    const addressHeading = text("h3", "medicine-details-panel-title", "Delivery address");
    const addressHead = row(addressHeading);
    addressPanel.append(addressHead, text("strong", "medicine-detail-value", address.name || order.memberName || ""), text("p", "medicine-delivery-line", orderAddressLine(order)));
    if (orderEditable(order)) {
      const edit = text("button", "oc-btn", address.house || address.pin ? "Edit address" : "Add address");
      edit.type = "button";
      edit.addEventListener("click", () => toggleOrderEdit(order.id, "page"));
      addressHead.append(edit);
      const editor = element("div", "ord-edit-wrap ord-edit medicine-address-editor");
      editor.id = `ordEdit-${order.id}`;
      editor.style.display = "none";
      addressPanel.append(editor);
    }
    const timeline = element("section", "medicine-booking-timeline", [text("h3", "medicine-details-panel-title", "Booking Timeline")]);
    const steps = order.status === "Cancelled" ? ["Order placed", "Order cancelled"] : ["Placed", "Verified", "Out for delivery", "Delivered"];
    const sequence = element("ol", "medicine-timeline-rows");
    steps.forEach((label, index) => {
      const cancelled = order.status === "Cancelled";
      const reached = cancelled || index < order.step;
      const current = !cancelled && index === order.step - 1 && order.step < 4;
      const node = element("li", "medicine-timeline-step");
      node.dataset.reached = String(reached);
      if (cancelled && index === 1) node.dataset.cancelled = "true";
      const date = text("span", "medicine-timeline-date", index === 0 ? order.date : reached ? "—" : "Pending");
      const marker = element("span", "medicine-timeline-marker", [element("span", "medicine-timeline-dot"), ...(index < steps.length - 1 ? [element("span", "medicine-timeline-line")] : [])]);
      const description = element("div", "medicine-timeline-description", [text("strong", "medicine-timeline-title", label)]);
      if (current) description.append(text("span", "medicine-timeline-current", "In progress"));
      node.append(date, marker, description);
      sequence.append(node);
    });
    timeline.append(sequence);
    const partner = itemPanel.querySelector(".ord-eta-compact");
    if (partner) timeline.append(partner);
    const payment = layout.querySelector(".cart-panel");
    const billing = order.paymentBreakdown || {};
    const amount = value => Number.isFinite(value) ? money(value) : "—";
    const payRow = (label, value, accent = false) => {
      const result = row(text("dt", "medicine-pay-label", label), text("dd", `medicine-pay-value${accent ? " is-accent" : ""}`, value));
      result.classList.add("medicine-pay-row");
      return result;
    };
    const paymentState = order.status === "Cancelled" ? "No charge" : order.paymentStatus || (/cash|cod/i.test(order.pay || "") ? "Pay on delivery" : order.pay ? "Paid" : "—");
    const badge = text("span", "medicine-payment-badge", paymentState);
    if (paymentState !== "Paid") badge.classList.add("is-unpaid");
    const paymentHead = row(text("h3", "os-title", "Payment Summary"), badge);
    paymentHead.classList.add("medicine-payment-heading");
    const breakdown = element("dl", "medicine-payment-breakdown", [
      payRow("Subtotal", amount(billing.subtotal)),
      payRow("Delivery", billing.delivery === 0 ? "Free" : amount(billing.delivery), billing.delivery === 0),
      payRow("Discount", Number.isFinite(billing.discount) ? `-${money(billing.discount)}` : "—", true),
      payRow("Taxes", amount(billing.taxes)),
    ]);
    const total = row(text("span", "medicine-pay-total-label", "Total Amount"), text("strong", "medicine-pay-total-value", money(order.total)));
    total.classList.add("medicine-payment-total");
    const paymentDetails = element("section", "medicine-payment-details", [
      text("h4", "medicine-payment-details-title", "Payment Details"),
      element("dl", "medicine-payment-metadata", [
        payRow("Payment Method", order.pay || "—"),
        payRow("Transaction ID", order.transactionId || "—"),
        payRow("Payment Date & Time", order.paidAt || order.paymentDate || "—"),
        payRow("Payment Type", order.pay ? /cash|cod/i.test(order.pay) ? "Cash on delivery" : "Online Payment" : "—"),
      ]),
    ]);
    payment.replaceChildren(paymentHead, breakdown, total, paymentDetails);
    const assistance = element("a", "medicine-assistance");
    assistance.href = "tel:+919135353535";
    const phone = element("span", "medicine-assistance-phone");
    phone.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 3.1 5.2 2 2 0 0 1 5.1 3h3a2 2 0 0 1 2 1.7l.4 2.8a2 2 0 0 1-.6 1.7L8.6 10.5a16 16 0 0 0 4.9 4.9l1.3-1.3a2 2 0 0 1 1.7-.6l2.8.4a2 2 0 0 1 1.7 2Z"/></svg>';
    const arrow = text("span", "medicine-assistance-arrow", "→");
    assistance.append(phone, element("span", "medicine-assistance-copy", [text("strong", "medicine-assistance-title", "Need assistance?"), text("span", "medicine-assistance-description", "Speak instantly with our medical support crew")]), arrow);
    layout.classList.add("medicine-details-grid");
    itemPanel.querySelector(".ord-detail-deliver")?.remove();
    layout.replaceChildren(element("div", "medicine-details-left", [itemPanel, addressPanel, timeline]), element("div", "medicine-details-right", [payment, assistance]));
    root.querySelector(".ord-progress")?.remove();
    root.replaceChildren(layout);
  };
  const navigate = href => parent.postMessage({ type: "care-flow:account-route", href }, location.origin);
  const trackingPage = new URLSearchParams(location.search).get("order-track") === "1";
  const renderTracking = orderId => {
    const root = document.getElementById("ordersContent");
    const order = orders.find(order => order.id === orderId);
    const back = element("button", "oc-btn medicine-track-back");
    back.type = "button";
    back.textContent = "←";
    back.setAttribute("aria-label", "Back to medicine orders");
    back.addEventListener("click", () => navigate("/account/orders/medicines/"));
    const title = element("h1", "pg-title");
    title.textContent = "Track your order";
    const heading = element("div", "medicine-track-heading", [back, title]);
    if (!order) {
      const empty = element("div", "ord-none");
      empty.textContent = "Order not found";
      root.replaceChildren(heading, empty);
      return;
    }
    const id = element("span", "oc-id"); id.textContent = `ID: ${order.id}`;
    const date = element("span", "oc-muted"); date.textContent = `Booked on ${order.date}`;
    const status = element("span", "oc-status"); status.textContent = order.status; stylePill(status);
    const summary = element("section", "medicine-track-summary", [row(element("div", "oc-col", [id, date]), status)]);
    const details = element("div", "medicine-track-content");
    details.innerHTML = orderDetailHTML(order.id, "page");
    enhanceDetails(details, order);
    root.replaceChildren(heading, summary, details);
  };
  const enhance = () => {
    const root = document.getElementById("ordersContent");
    if (!root) return;
    root.querySelectorAll(".cart-layout:has(> .orders-page-rows) > .cart-panel").forEach(panel => panel.remove());
    root.querySelectorAll(".cart-panel .help-card").forEach(help => {
      const panel = help.closest(".cart-panel");
      if (help.textContent.includes("Need help with this order?") && help.parentElement !== panel) help.parentElement.remove();
    });
    root.querySelectorAll(".yc-pagehead").forEach(node => node.classList.add("pg-head"));
    root.querySelectorAll(".pg-head button[onclick='goToShop()']").forEach(button => button.remove());
    root.querySelectorAll(".yc-title").forEach(node => node.classList.add("pg-title"));
    root.querySelectorAll(".yc-sub").forEach(node => node.classList.add("pg-sub"));
    root.querySelectorAll(".ord-card:not([data-account-styled])").forEach(card => {
      card.dataset.accountStyled = "true";
      card.classList.add("oc");
      card.removeAttribute("onclick");
      card.removeAttribute("onkeydown");
      card.removeAttribute("role");
      card.removeAttribute("tabindex");
      card.removeAttribute("aria-label");
      const id = card.querySelector(".ord-card-eyebrow");
      id?.querySelector(".material-symbols-outlined")?.remove();
      if (id) {
        id.textContent = "ID: " + id.textContent.replace(/^\s*Order\s*#?\s*/i, "").trim();
        id.className = "oc-id";
      }
      const title = card.querySelector(".ord-card-id");
      if (title) title.className = "oc-test-t";
      const meta = [...card.querySelectorAll(".ord-card-meta-item")];
      meta.forEach(node => { node.className = "oc-muted"; node.querySelector(".material-symbols-outlined")?.remove(); });
      if (meta[0]) meta[0].textContent = "Booked on " + meta[0].textContent.trim();
      const status = card.querySelector(".ord-card-status");
      if (status) status.className = "oc-status";
      const prescription = card.querySelector(".ord-card-items");
      if (prescription) prescription.className = "oc-muted";
      const amount = card.querySelector(".ord-card-total");
      if (amount) amount.className = "oc-amt num";
      const reorder = card.querySelector(".ord-card-reorder");
      if (reorder) reorder.className = "oc-btn is-primary";
      const view = element("button", "oc-btn medicine-order-view");
      view.type = "button";
      view.addEventListener("click", () => navigate(`/account/orders/medicines/track/?id=${encodeURIComponent(card.dataset.orderId)}`));
      view.textContent = card.querySelector(".ord-card-cta")?.textContent.replace("chevron_right", "").trim() || "View order";
      const amountLabel = element("span", "oc-label");
      amountLabel.textContent = "Amount Payable";
      const foot = row(element("div", "oc-col", [amountLabel, amount]), element("div", "oc-actions", [view, reorder]));
      foot.classList.add("oc-foot");
      const arrival = meta[2];
      if (arrival) arrival.classList.add("medicine-order-arrival");
      const orderId = id?.textContent.replace(/^ID:\s*/, "");
      card.dataset.orderId = orderId;
      const order = typeof orders !== "undefined" ? orders.find(item => item.id === orderId) : null;
      card.dataset.orderMember = String(order?.memberName || order?.patientName || order?.name || "").trim();
      card.dataset.orderStatus = /cancel/i.test(order?.status || status?.textContent || "") ? "cancelled" : order?.step === 4 || /^delivered$/i.test(order?.status || status?.textContent || "") ? "completed" : "pending";
      stylePill(status);
      const items = order?.items || [];
      const tiles = element("span", "medicine-item-tiles");
      tiles.setAttribute("aria-hidden", "true");
      const tile = (text, extraClass = "") => {
        const node = element("span", `medicine-item-tile ${extraClass}`.trim());
        node.textContent = text;
        return node;
      };
      if (items.length) {
        tiles.append(tile("+", "medicine-item-tile-plus"));
        items.slice(0, 2).forEach(item => {
          const name = item.replace(/\s*×\s*\d+\s*$/, "");
          const words = name.split(/[\s-]+/).filter(word => /^[A-Za-z]/.test(word));
          const initials = words.length > 1 ? words.slice(0, 2).map(word => word[0]).join("") : (words[0] || name).slice(0, 2);
          tiles.append(tile(initials.toUpperCase()));
        });
        if (items.length > 2) tiles.append(tile(`+${items.length - 2}`));
      }
      const copy = element("div", "oc-col", [title, prescription, meta[1], ...meta.slice(3)]);
      const products = element("div", "medicine-summary-products", [items.length ? tiles : null, copy]);
      const summary = row(products, arrival);
      summary.classList.add("oc-test");
      const bookedForLabel = element("span", "oc-label");
      bookedForLabel.textContent = "Booked for";
      const bookedForName = element("span", "oc-name");
      bookedForName.textContent = card.dataset.orderMember || "—";
      const children = [row(element("div", "oc-col", [id, meta[0]]), status), row(element("div", "oc-col", [bookedForLabel, bookedForName])), summary];
      children.push(foot);
      card.replaceChildren(...children);
    });
    root.querySelectorAll("button, a.btn").forEach(button => {
      if (!button.classList.contains("qty-btn") && !button.classList.contains("ord-fbtn") && !button.closest(".medicine-member-menu")) button.classList.add("oc-btn");
    });
    root.querySelectorAll("button[onclick*='reorder(']:not([data-account-reorder])").forEach(button => {
      button.dataset.accountReorder = "true";
      button.textContent = "Reorder";
    });
    root.querySelectorAll(".ord-change-btn, .ord-edit-wrap:not(.medicine-address-editor)").forEach(node => node.remove());
    root.querySelectorAll(".ord-detail-deliver").forEach(node => {
      if (node.querySelector(".ord-detail-deliver-line")?.textContent.trim() === "Add your delivery address") node.remove();
    });
    root.querySelectorAll(".ord-status").forEach(stylePill);
    filterOrders(root);
  };
  const originalOpenOrderDetail = window.openOrderDetail;
  const originalSaveOrderEdit = window.saveOrderEdit;
  window.saveOrderEdit = orderId => {
    originalSaveOrderEdit(orderId);
    // Validation failures keep their editor open; successful saves rebuild the order view.
    if (document.getElementById(`oeErr-${orderId}`)) return;
    saveState();
    if (trackingPage) { renderTracking(orderId); enhance(); }
  };
  window.openOrderDetail = (orderId, context) => {
    if (context === "modal") return originalOpenOrderDetail(orderId, context);
    closeModal(false);
    if (trackingPage) { renderTracking(orderId); enhance(); }
    else navigate(`/account/orders/medicines/track/?id=${encodeURIComponent(orderId)}`);
  };
  if (trackingPage) renderTracking(document.documentElement.dataset.orderTrackId);
  enhance();
  new MutationObserver(enhance).observe(document.getElementById("ordersContent"), { childList: true, subtree: true });
})();
