import puppeteer from "puppeteer-core";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
const root = path.resolve("public/care-flows");
const server = createServer(async (req, res) => {
  const file = path.resolve(root, "." + decodeURIComponent(new URL(req.url, "http://localhost").pathname));
  if (!file.startsWith(root + path.sep)) { res.writeHead(403).end(); return; }
  try {
    const body = await readFile(file);
    res.setHeader("Content-Type", ({ ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".svg": "image/svg+xml" })[path.extname(file)] || "application/octet-stream");
    res.end(body);
  } catch { res.writeHead(404).end(); }
});
await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
const browser = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true });
try {
  for (const width of [1440, 390]) {
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    await page.setViewport({ width, height: 900 });
    await page.goto(`http://127.0.0.1:${server.address().port}/doctor-listing.html`, { waitUntil: "networkidle2" });
    await page.waitForSelector(".doctor-consultation-types");
    const check = () => page.evaluate(() => [...document.querySelectorAll(".doctor-list-card")].every(card => {
      const d = doctors.find(d => d.id === Number(card.querySelector("[data-doc]").dataset.doc));
      const shown = [...card.querySelectorAll("[data-consultation-mode]")].map(node => node.dataset.consultationMode);
      return shown.length === d.modes.length && d.modes.every(mode => shown.includes(mode));
    }));
    if (!await check()) throw new Error("Card consultation types do not match doctor offerings");
    await page.hover(".doctor-consultation-types [data-consultation-mode='Priority']");
    await page.waitForFunction(() => getComputedStyle(document.querySelector(".doctor-priority-tooltip")).visibility === "visible");
    const hint = await page.$eval(".doctor-priority-tooltip", node => node.textContent);
    if (hint !== "Expect a call from the doctor within four hours.") throw new Error("Priority hover text is incorrect");
    if (!await page.$eval("[data-consultation-mode='Online']", node => node.textContent.startsWith("Standard video & audio"))) throw new Error("Standard wording missing");
    const contrast = await page.$eval(".doctor-priority-tooltip", node => ({ background: getComputedStyle(node).backgroundColor, color: getComputedStyle(node).color }));
    if (contrast.background !== "rgb(19, 68, 51)" || contrast.color !== "rgb(255, 255, 255)") throw new Error("Priority tooltip contrast is incorrect");
    const cleanPills = await page.$$eval(".doctor-consultation-types [data-consultation-mode]", nodes => nodes.every(node => !node.querySelector(".doctor-consultation-fee") && !node.textContent.includes("₹")));
    if (!cleanPills) throw new Error("Consultation pills should not contain prices");
    await page.click(".doctor-actions button.outline");
    await page.waitForSelector(".profile-doctor-copy .doctor-consultation-types");
    const profile = await page.evaluate(() => {
      const actual = [...document.querySelectorAll(".profile-doctor-copy [data-consultation-mode]")].map(node => node.dataset.consultationMode);
      return actual.length === doctor().modes.length && doctor().modes.every(mode => actual.includes(mode));
    });
    if (!profile) throw new Error("Doctor profile consultation types do not match offerings");
    await page.goto(`http://127.0.0.1:${server.address().port}/doctor-listing.html`, { waitUntil: "networkidle2" });
    await page.waitForSelector(".doctor-consultation-types");
    await page.$eval("#q", input => { input.value = "Karthik"; input.dispatchEvent(new Event("input", { bubbles: true })); });
    await page.waitForSelector(".doctor-consultation-types");
    if (!await check()) throw new Error("Consultation types lost after search");
    await page.$eval("#q", input => { input.value = ""; input.dispatchEvent(new Event("input", { bubbles: true })); });
    await page.$eval("input[name='mode'][value='Online']", input => { input.checked = true; input.dispatchEvent(new Event("input", { bubbles: true })); });
    await page.waitForSelector(".doctor-consultation-types");
    await page.click(".doctor-actions button:not(.outline)");
    await page.waitForSelector("#bookingMode");
    await page.waitForFunction(() => document.querySelector("#bookingMode").value === "Online");
    const modesMatch = await page.evaluate(() => {
      const options = [...document.querySelectorAll("#bookingMode option")].map(option => option.value);
      return options.length === doctor().modes.length && options.every(mode => doctor().modes.includes(mode));
    });
    if (!modesMatch) throw new Error("Appointment options must match the doctor's consultation types");
    for (const mode of ["Online", "Priority"]) {
      await page.select("#bookingMode", mode);
      await page.waitForFunction(() => !!document.querySelector(".demo-call-choice") && !document.querySelector(".demo-call-choice").hidden);
      const calls = await page.$$eval(".demo-call-choice input", nodes => nodes.map(node => node.value));
      if (calls.join("|") !== "Video|Audio") throw new Error("Video/audio choices missing");
      await page.$eval("input[name='callType'][value='Audio']", input => { input.checked = true; input.dispatchEvent(new Event("change", { bubbles: true })); });
      const expected = mode === "Priority" ? "Priority audio consultation" : "Standard audio consultation";
      await page.waitForFunction(text => [...document.querySelectorAll(".flow-consultation-item small,.checkout-item small")].some(item => item.textContent.includes(text)), {}, expected);
      if (mode === "Priority") {
        const state = await page.evaluate(() => ({ time: draft.time, date: draft.date, today: day(), dateHidden: document.querySelector("#bookingSchedule .date-tabs").hidden }));
        if (state.time !== "Within 4 hours" || state.date !== state.today || !state.dateHidden) throw new Error(JSON.stringify(state));
      }
    }
    await page.select("#bookingMode", "Clinic");
    await page.waitForFunction(() => document.querySelector(".demo-call-choice").hidden && !draft.callType);
    await page.waitForFunction(() => [...document.querySelectorAll(".flow-consultation-item small,.checkout-item small")].some(item => item.textContent.includes("In-clinic consultation")));
    const change = await page.$$("main a");
    let changeLink;
    for (const link of change) if ((await link.evaluate(e => e.textContent.trim())) === "Change appointment") changeLink = link;
    if (!changeLink) throw new Error("Change appointment link missing");
    await changeLink.click();
    await page.waitForFunction(() => location.pathname.endsWith("doctor-listing.html"));
    await page.waitForSelector(".doctor-consultation-types");
    await page.$eval("#q", input => { input.value = "Karthik"; input.dispatchEvent(new Event("input", { bubbles: true })); });
    await page.click(".doctor-actions button:not(.outline)");
    await page.waitForSelector("#bookingMode");
    const remoteOnly = await page.$$eval("#bookingMode option", options => options.map(option => option.value));
    if (remoteOnly.includes("Clinic") || remoteOnly.join("|") !== "Online|Priority") throw new Error("An online-only doctor must not show clinic consultation");
    const providers = await page.evaluate(() => doctors.map(d => ({ id: d.id, name: d.name, modes: d.modes })));
    for (const provider of providers) {
      await page.goto(`http://127.0.0.1:${server.address().port}/doctor-profile.html?id=${provider.id}`, { waitUntil: "networkidle2" });
      await page.waitForSelector(".profile-doctor-copy .doctor-consultation-types");
      const profileModes = await page.$$eval(".profile-doctor-copy [data-consultation-mode]", nodes => nodes.map(node => ({ mode: node.dataset.consultationMode, available: node.dataset.available === "true" })));
      if (profileModes.some(item => !provider.modes.includes(item.mode))) throw new Error(`Unsupported type on ${provider.name}: ${JSON.stringify({ provider, profileModes, actual: await page.evaluate(() => ({ id: doctor().id, draft: draft.doctorId })) })}`);
      await page.click("#liveBook");
      await page.waitForSelector("#bookingMode");
      await page.waitForSelector(".demo-call-choice");
      const bookingModes = await page.$$eval("#bookingMode option", nodes => nodes.map(node => ({ mode: node.value, available: !node.disabled })));
      if (JSON.stringify(profileModes) !== JSON.stringify(bookingModes)) throw new Error(`Profile and booking differ for ${provider.name}: ${JSON.stringify({ profileModes, bookingModes })}`);
      if (provider.modes.includes("Priority")) {
        if (!bookingModes.find(item => item.mode === "Priority")?.available) throw new Error(`Priority is incorrectly disabled for ${provider.name}`);
        await page.select("#bookingMode", "Priority");
        await page.waitForFunction(() => draft.mode === "Priority" && draft.time === "Within 4 hours" && !document.getElementById("next").disabled);
        await page.waitForFunction(() => draft.consultationFee === consultationFee(doctor(), "Priority") && document.getElementById("summaryTotal").textContent === money(consultationFee(doctor(), "Priority") - (draft.discount || 0)));
        const correctRates = await page.evaluate(() => {
          const d = doctor();
          return d.modes.every(mode => consultationFee(d, mode) === ({ Clinic: 500, Online: 800, Priority: 1200 })[mode]);
        });
        if (!correctRates) throw new Error(`Sample prices are inconsistent for ${provider.name}`);
        await page.$eval("input[name='callType'][value='Audio']", input => { input.checked = true; input.dispatchEvent(new Event("change", { bubbles: true })); });
        const guarded = await page.evaluate(() => {
          const d = doctor();
          const futureStandard = { ...d, availability: day(10), availableFrom: day(10), priorityAvailable: true, isAvailable: true };
          return !unavailableDoctor(futureStandard, "Priority") &&
            unavailableDoctor({ ...futureStandard, priorityAvailable: false }, "Priority") &&
            unavailableDoctor({ ...futureStandard, bookingDisabled: true }, "Priority") &&
            unavailableDoctor({ ...futureStandard, unavailableDates: [day()] }, "Priority") &&
            unavailableDoctor({ ...futureStandard, priorityUnavailableDates: [day()] }, "Priority");
        });
        if (!guarded) throw new Error(`Priority availability guards failed for ${provider.name}`);
      }
    }
    await page.click("#next");
    await page.waitForSelector("#patients");
    await page.waitForFunction(() => document.getElementById("summaryTotal").textContent === money(consultationFee(doctor(), draft.mode) - (draft.discount || 0)));
    await page.$eval("#consent", input => { input.checked = true; input.dispatchEvent(new Event("change", { bubbles: true })); });
    await page.click("#next");
    await page.waitForSelector("#openPaymentWindow");
    const checkout = await page.evaluate(() => ({ fee: consultationFee(doctor(), draft.mode), shown: document.querySelector(".checkout-item strong")?.textContent, expected: money(consultationFee(doctor(), draft.mode)) }));
    if (checkout.shown !== checkout.expected) throw new Error(JSON.stringify(checkout));
    await page.click("#openPaymentWindow");
    await page.waitForSelector(".payment-dialog-amount");
    const payment = await page.$eval(".payment-dialog-amount", node => node.textContent);
    const expectedPayment = await page.evaluate(() => money(consultationFee(doctor(), draft.mode) - (draft.discount || 0)));
    if (payment !== expectedPayment) throw new Error("Payment amount does not match selected consultation fee");
    await page.evaluate(() => document.querySelector("dialog[open]").close());
    if (errors.length) throw new Error(errors.join("\n"));
    console.log(JSON.stringify({ width, doctorsChecked: providers.length, consultationAvailability: "profile and booking match for every doctor", priority: "independent of scheduled slots; unavailable guards respected", cards: "match doctor modes", tooltip: "passed", wording: "Standard", summary: "updates with consultation and call type", changeAppointment: "returns to doctor list" }));
    await page.close();
  }
} finally { await browser.close(); server.close(); }
