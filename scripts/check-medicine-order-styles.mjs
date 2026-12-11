import puppeteer from "puppeteer-core";
import path from "node:path";
import os from "node:os";

const base = process.argv[2] || "http://127.0.0.1:3000";
const browser = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true });
try {
  for (const width of [1440, 390]) {
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    await page.setViewport({ width, height: 1000 });
    await page.goto(`${base}/account/orders/`, { waitUntil: "networkidle2" });
    await page.waitForSelector(".ord-card.oc");
    const measure = e => {
      const css = getComputedStyle(e);
      return { radius: css.borderRadius, border: css.borderColor, background: css.backgroundColor, shadow: css.boxShadow, padding: css.padding, font: css.fontFamily };
    };
    const tests = await page.$eval(".ord-card.oc", measure);
    const testPills = await page.$$eval(".ord-card .oc-status", nodes => nodes.map(node => {
      const css = getComputedStyle(node);
      return { label: node.textContent.trim(), color: css.color, background: css.backgroundColor, padding: css.padding, radius: css.borderRadius, fontSize: css.fontSize, fontWeight: css.fontWeight };
    }));
    await page.goto(`${base}/account/orders/medicines/`, { waitUntil: "networkidle2" });
    let frame = await page.waitForFrame(f => f.url().includes("epaharmacy.html?site-account=1"));
    await frame.waitForSelector(".ord-card.oc[data-account-styled]");
    const medicines = await frame.$eval(".ord-card.oc", measure);
    await frame.waitForSelector(".medicine-order-filters .ord-fbtn");
    const examples = await frame.$$eval(".ord-card", cards => cards.map(card => ({ member: card.querySelector(".oc-name")?.textContent, status: card.dataset.orderStatus })));
    if (examples.some(card => !card.member || card.member === "—") || !["pending", "completed", "cancelled"].every(status => examples.some(card => card.status === status))) throw new Error("Named status examples are missing");
    if (await frame.$(".ord-deliver, .ord-change-btn, .ord-edit-wrap")) throw new Error("Delivery change block should be removed");
    if (await frame.$("button[onclick*='reorder('] svg, button[onclick*='reorder('] .material-symbols-outlined")) throw new Error("Reorder icons should be removed");
    const medicinePills = await frame.$$eval(".ord-card .oc-status", nodes => nodes.map(node => {
      const css = getComputedStyle(node);
      return { label: node.textContent.trim(), color: css.color, background: css.backgroundColor, padding: css.padding, radius: css.borderRadius, fontSize: css.fontSize, fontWeight: css.fontWeight };
    }));
    for (const label of ["Completed", "Cancelled"]) {
      const source = testPills.find(pill => pill.label === label);
      const target = medicinePills.find(pill => pill.label === label);
      if (source && JSON.stringify(source) !== JSON.stringify(target)) throw new Error(`Pill differs: ${JSON.stringify({ source, target })}`);
    }
    await frame.hover(".medicine-order-view");
    const hover = await frame.$eval(".medicine-order-view", node => ({ color: getComputedStyle(node).color, border: getComputedStyle(node).borderColor }));
    await frame.waitForFunction(() => getComputedStyle(document.querySelector(".medicine-order-view")).borderColor === "rgb(53, 179, 74)");
    await page.mouse.move(0, 0);
    const labels = await frame.$$eval(".medicine-order-filters .ord-fgroup button", buttons => buttons.map(button => button.textContent));
    if (labels.join("|") !== "All|Ongoing|Completed|Cancelled") throw new Error("Medicine filters do not match tests");
    await frame.click(".medicine-member-trigger");
    await frame.waitForSelector(".medicine-member-menu[open]");
    await frame.click(".medicine-member-option[data-member='Shali']");
    await frame.waitForFunction(() => document.querySelector(".medicine-member-label").textContent === "Shali");
    await frame.click(".medicine-member-trigger");
    await page.keyboard.press("Escape");
    await frame.waitForSelector(".medicine-member-menu[open]", { hidden: true });
    await frame.select(".ord-member select", "all");
    for (const status of ["completed", "pending", "cancelled", "all"]) {
      await frame.click(`.medicine-order-filters button[data-order-status='${status}']`);
      const result = await frame.evaluate(selected => {
        const visible = [...document.querySelectorAll(".orders-page-rows .ord-card")].filter(card => !card.hidden);
        return { count: visible.length, correct: visible.every(card => selected === "all" || card.dataset.orderStatus === selected), empty: !document.querySelector(".orders-page-rows .ord-none").hidden };
      }, status);
      if (!result.correct || result.empty !== (result.count === 0)) throw new Error(JSON.stringify({ status, result }));
    }
    await frame.waitForSelector(".ord-member select[aria-label='Filter by family member']");
    await frame.evaluate(() => {
      orders[0].name = "Member A";
      orders[1].name = "Member B";
      orders[2].name = "Member A";
      goToOrders();
    });
    await frame.waitForFunction(() => [...document.querySelectorAll(".ord-member option")].some(option => option.value === "Member A"));
    await frame.select(".ord-member select", "Member A");
    const memberCards = await frame.$$eval(".ord-card:not([hidden])", cards => cards.map(card => card.querySelector(".oc-name")?.textContent));
    if (memberCards.length !== 2 || memberCards.some(name => name !== "Member A")) throw new Error("Member filter failed");
    await frame.click("button[data-order-status='completed']");
    if (await frame.$(".ord-card:not([hidden])")) throw new Error("Member and status filters must combine");
    await frame.select(".ord-member select", "Member B");
    if ((await frame.$$(".ord-card:not([hidden])")).length !== 1) throw new Error("Completed member order is missing");
    await frame.click("button[data-order-status='all']");
    await frame.select(".ord-member select", "all");
    for (const key of ["radius", "border", "background", "shadow", "padding"]) if (tests[key] !== medicines[key]) {
      console.log(await frame.evaluate(() => ({
        root: document.documentElement.outerHTML.slice(0, 120), body: document.body.className,
        backgrounds: [document.documentElement, document.body].map(e => getComputedStyle(e).background),
        sheets: [...document.styleSheets].filter(s => s.href?.includes("site-integration")).map(s => ({ href: s.href, rules: [...s.cssRules].filter(r => r.cssText.includes("ord-card.oc") || r.cssText.includes("padding: 0px 40px")).map(r => r.cssText) })),
      })));
      await page.screenshot({ path: path.join(os.tmpdir(), `medicine-orders-${width}.png`) });
      throw new Error(`${key}: ${tests[key]} / ${medicines[key]}`);
    }
    if (await frame.$(".cart-layout:has(> .orders-page-rows) > .cart-panel")) throw new Error("List help section should be removed");
    await page.screenshot({ path: path.join(os.tmpdir(), `medicine-orders-${width}.png`) });
    await frame.click(".oc-actions .oc-btn:not(.is-primary)");
    await page.waitForFunction(() => location.pathname === "/account/orders/medicines/track/" && location.search.includes("id="));
    frame = await page.waitForFrame(f => f.url().includes("order-track=1"));
    await frame.waitForSelector(".ord-detail-box");
    if (await page.$("nav[aria-label='Order type']")) throw new Error("Order type tabs should not appear on tracking pages");
    const paymentLayout = await frame.evaluate(() => ({
      breakdown: [...document.querySelectorAll(".medicine-payment-breakdown dt")].map(node => node.textContent),
      details: [...document.querySelectorAll(".medicine-payment-metadata dt")].map(node => node.textContent),
      assistance: document.querySelector(".medicine-assistance")?.getAttribute("href"),
      badge: document.querySelector(".medicine-payment-badge")?.textContent,
    }));
    if (paymentLayout.breakdown.join("|") !== "Subtotal|Delivery|Discount|Taxes" || paymentLayout.details.length !== 4 || paymentLayout.assistance !== "tel:+919135353535" || !paymentLayout.badge) throw new Error(JSON.stringify(paymentLayout));
    await frame.waitForSelector(".medicine-track-summary");
    await page.reload({ waitUntil: "networkidle2" });
    frame = await page.waitForFrame(f => f.url().includes("order-track=1"));
    await frame.waitForSelector(".ord-detail-box");
    await page.screenshot({ path: path.join(os.tmpdir(), `medicine-order-details-${width}.png`) });
    const details = await frame.evaluate(() => ({
      overflow: document.documentElement.scrollWidth > innerWidth,
      items: !!document.querySelector(".ord-detail-box")?.textContent.trim(),
      invoice: !!document.querySelector("button[onclick^='openInvoice']"),
      summary: !!document.querySelector(".cart-panel .os-title"),
      help: [...document.querySelectorAll(".cart-panel .help-card")].some(e => e.textContent.includes("Need help with this order?")),
    }));
    if (details.overflow || !details.items || !details.invoice || !details.summary || details.help || errors.length) throw new Error(JSON.stringify({ details, errors }));
    await frame.$eval("#ordersContent button[onclick^='openInvoice']", e => e.scrollIntoView({ block: "center", behavior: "instant" }));
    await frame.click("#ordersContent button[onclick^='openInvoice']");
    await frame.waitForSelector(".modal-backdrop.open .inv-actions");
    await frame.evaluate(() => closeModal(false));
    await frame.waitForSelector(".modal-backdrop.open", { hidden: true });
    await frame.$eval(".medicine-track-back", e => e.scrollIntoView({ block: "center", behavior: "instant" }));
    await frame.click(".medicine-track-back");
    await page.waitForFunction(() => location.pathname === "/account/orders/medicines/");
    frame = await page.waitForFrame(f => f.url().includes("epaharmacy.html?site-account=1"));
    await frame.waitForSelector(".ord-card.oc[data-account-styled]");
    console.log(JSON.stringify({ width, tests, medicines, details, tracking: "separate page, refresh and back passed", errors }));
    await page.close();
  }
} finally { await browser.close(); }
