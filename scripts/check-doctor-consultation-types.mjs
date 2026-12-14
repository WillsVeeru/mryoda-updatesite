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
      const {mode,callType,choices} = listingConsultationFilter();
      const common = shown.length === d.modes.length && d.modes.every(mode => shown.includes(mode));
      if (singleConsultationDoctor(d)) {
        const variants=consultationPriceVariants(d), rows=[...card.querySelectorAll('[data-consultation-price]')];
        return common && card.querySelector('.fee-label').textContent==='Consultation fee' &&
          !card.querySelector('.consultation-price-note') && rows.length===variants.length &&
          rows.every((row,i)=>row.querySelector('span').textContent===variants[i].label && row.querySelector('strong').textContent===money(variants[i].fee)) &&
          [...card.querySelectorAll('.doctor-actions button')].map(button=>button.textContent).join('|')==='View profile|Book consultation';
      }
      return common && card.querySelector('.fee-label').textContent === 'Consultations from' &&
        card.querySelector('.doctor-booking strong').textContent === money(consultationStartingFee(d, mode, callType, choices)) &&
        card.querySelector('.consultation-price-note').textContent === 'Price varies by consultation type.' &&
        card.querySelectorAll('.doctor-actions button').length === 1 && card.querySelector('.doctor-actions button').textContent === 'View profile & prices';
    }));
    if (!await check()) throw new Error("Card consultation types do not match doctor offerings");
    const singleTypes = await page.evaluate(() => doctors.filter(singleConsultationDoctor).map(d=>d.modes[0]));
    if (!['Clinic','Online','Priority'].every(mode=>singleTypes.includes(mode))) throw new Error('Missing single-type sample providers');
    await page.hover(".doctor-consultation-types [data-consultation-mode='Priority']");
    await page.waitForFunction(() => getComputedStyle(document.querySelector(".doctor-priority-tooltip")).visibility === "visible");
    const hint = await page.$eval(".doctor-priority-tooltip", node => node.textContent);
    if (hint !== "Expect a call from the doctor within four hours.") throw new Error("Priority hover text is incorrect");
    if (!await page.$eval("[data-consultation-mode='Online']", node => node.textContent.startsWith("Standard video & audio"))) throw new Error("Standard wording missing");
    const contrast = await page.$eval(".doctor-priority-tooltip", node => ({ background: getComputedStyle(node).backgroundColor, color: getComputedStyle(node).color }));
    if (contrast.background !== "rgb(19, 68, 51)" || contrast.color !== "rgb(255, 255, 255)") throw new Error("Priority tooltip contrast is incorrect");
    const cleanPills = await page.$$eval(".doctor-consultation-types [data-consultation-mode]", nodes => nodes.every(node => !node.querySelector(".doctor-consultation-fee") && !node.textContent.includes("₹")));
    if (!cleanPills) throw new Error("Consultation pills should not contain prices");
    await page.click(".doctor-actions button");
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
    await page.select('#consultationFilter','Online-Video');
    await page.waitForSelector(".doctor-consultation-types");
    if (!await check()) throw new Error('Filtered starting prices do not match consultation options');
    await page.screenshot({ path: `tmp/consultation-listing-${width}.png`, fullPage: true });
    await page.click(".doctor-actions button:not(.outline)");
    await page.waitForSelector('.profile-consultation-prices');
    await page.click('input[name="profileConsultation"][value="Online-Video"]');
    await page.click('#liveBook');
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
    await page.waitForSelector('.profile-consultation-prices');
    await page.click('input[name="profileConsultation"][value="Online-Video"]');
    await page.click('#liveBook');
    await page.waitForSelector("#bookingMode");
    const remoteOnly = await page.$$eval("#bookingMode option", options => options.map(option => option.value));
    if (remoteOnly.includes("Clinic") || remoteOnly.join("|") !== "Online|Priority") throw new Error("An online-only doctor must not show clinic consultation");
    const providers = await page.evaluate(() => doctors.map(d => ({ id: d.id, name: d.name, modes: d.modes })));
    for (const provider of providers) {
      await page.goto(`http://127.0.0.1:${server.address().port}/doctor-profile.html?id=${provider.id}`, { waitUntil: "networkidle2" });
      await page.waitForSelector(".profile-doctor-copy .doctor-consultation-types");
      const profilePricesCorrect = await page.evaluate(() => {
        const d = doctor();
        const rows = [...document.querySelectorAll('.profile-consultation-prices [data-price-mode]')];
        return rows.length === consultationPriceVariants(d).length && rows.every(row => d.modes.includes(row.dataset.priceMode) && row.querySelector('strong').textContent === money(consultationFee(d, row.dataset.priceMode, row.dataset.callType)));
      });
      if (!profilePricesCorrect) throw new Error(`Profile prices differ from offered modes for ${provider.name}`);
      const profileModes = await page.$$eval(".profile-doctor-copy [data-consultation-mode]", nodes => nodes.map(node => ({ mode: node.dataset.consultationMode, available: node.dataset.available === "true" })));
      if (profileModes.some(item => !provider.modes.includes(item.mode))) throw new Error(`Unsupported type on ${provider.name}: ${JSON.stringify({ provider, profileModes, actual: await page.evaluate(() => ({ id: doctor().id, draft: draft.doctorId })) })}`);
      const choices = await page.$$eval('.profile-consultation-prices input:not(:disabled)', nodes => nodes.map(node => node.value));
      for (const choice of choices) {
        await page.click(`.profile-consultation-prices input[value="${choice}"]`);
        const correctChoice = await page.evaluate(() => {
          const checked = [...document.querySelectorAll('.profile-consultation-prices input:checked')];
          const row = checked[0]?.closest('label');
          return checked.length === 1 && !document.getElementById('liveBook').disabled && document.getElementById('liveBook').textContent.endsWith(row.querySelector('strong').textContent);
        });
        if (!correctChoice) throw new Error(`Profile selection or CTA price failed for ${provider.name}: ${choice}`);
      }
      const selectedChoice = choices.at(-1);
      if (provider.id === 1) await page.screenshot({ path: `tmp/consultation-profile-${width}.png`, fullPage: true });
      await page.click("#liveBook");
      await page.waitForSelector("#bookingMode");
      await page.waitForSelector(".demo-call-choice");
      const preservedChoice = await page.evaluate(() => draft.mode + '-' + (draft.mode === 'Clinic' ? '' : draft.callType));
      if (preservedChoice !== selectedChoice) throw new Error(`Profile consultation choice was lost for ${provider.name}`);
      const labels = await page.$$eval('#bookingMode option', nodes => nodes.map(node => node.textContent));
      if (labels.some(label => !['In-clinic', 'Standard', 'Priority'].includes(label))) throw new Error('Booking choices must use short labels without prices');
      for (const mode of provider.modes) {
        await page.select('#bookingMode', mode);
        const detailPriceCorrect = await page.evaluate(() => document.querySelector('.consultation-detail-price b')?.textContent === money(consultationFee(doctor(), draft.mode, draft.callType)));
        if (!detailPriceCorrect) throw new Error(`Details price does not match ${mode} for ${provider.name}`);
        if (mode !== 'Clinic') {
          for (const call of ['Audio', 'Video']) {
            await page.$eval(`input[name="callType"][value="${call}"]`, input => { input.checked = true; input.dispatchEvent(new Event('change', { bubbles: true })); });
            await page.waitForFunction(() => {
              const expected = money(consultationFee(doctor(), draft.mode, draft.callType));
              return document.querySelector('.consultation-detail-price b')?.textContent === expected && document.getElementById('summaryTotal').textContent === expected;
            });
          }
          await page.evaluate(() => { draft.coupon='DEMO10'; save(); document.dispatchEvent(new Event('change', { bubbles:true })); });
          await page.$eval('input[name="callType"][value="Audio"]', input => { input.checked=true; input.dispatchEvent(new Event('change', { bubbles:true })); });
          await page.waitForFunction(() => {
            const fee=consultationFee(doctor(),draft.mode,draft.callType);
            return draft.discount===Math.round(fee*.1) && document.getElementById('summaryTotal').textContent===money(fee-draft.discount);
          });
          await page.evaluate(() => { draft.coupon='';draft.discount=0;save();document.dispatchEvent(new Event('change',{bubbles:true})); });
        }
      }
      const bookingModes = await page.$$eval("#bookingMode option", nodes => nodes.map(node => ({ mode: node.value, available: !node.disabled })));
      if (JSON.stringify(profileModes) !== JSON.stringify(bookingModes)) throw new Error(`Profile and booking differ for ${provider.name}: ${JSON.stringify({ profileModes, bookingModes })}`);
      if (provider.modes.includes("Priority")) {
        if (!bookingModes.find(item => item.mode === "Priority")?.available) throw new Error(`Priority is incorrectly disabled for ${provider.name}`);
        await page.select("#bookingMode", "Priority");
        await page.waitForFunction(() => draft.mode === "Priority" && draft.time === "Within 4 hours" && !document.getElementById("next").disabled);
        await page.waitForFunction(() => draft.consultationFee === consultationFee(doctor(), "Priority", draft.callType) && document.getElementById("summaryTotal").textContent === money(consultationFee(doctor(), "Priority", draft.callType) - (draft.discount || 0)));
        const correctRates = await page.evaluate(() => {
          const d = doctor();
          return d.modes.every(mode => mode === 'Clinic' ? consultationFee(d, mode) === 500 : ['Video', 'Audio'].every(call => consultationFee(d, mode, call) === ({ Online: { Video: 800, Audio: 600 }, Priority: { Video: 1200, Audio: 1000 } })[mode][call]));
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
    await page.waitForFunction(() => document.getElementById("summaryTotal").textContent === money(consultationFee(doctor(), draft.mode, draft.callType) - (draft.discount || 0)));
    await page.$eval("#consent", input => { input.checked = true; input.dispatchEvent(new Event("change", { bubbles: true })); });
    await page.click("#next");
    await page.waitForSelector("#openPaymentWindow");
    const checkout = await page.evaluate(() => ({ fee: consultationFee(doctor(), draft.mode, draft.callType), shown: document.querySelector(".checkout-item strong")?.textContent, expected: money(consultationFee(doctor(), draft.mode, draft.callType)) }));
    if (checkout.shown !== checkout.expected) throw new Error(JSON.stringify(checkout));
    await page.click("#openPaymentWindow");
    await page.waitForSelector(".payment-dialog-amount");
    const payment = await page.$eval(".payment-dialog-amount", node => node.textContent);
    const expectedPayment = await page.evaluate(() => money(consultationFee(doctor(), draft.mode, draft.callType) - (draft.discount || 0)));
    if (payment !== expectedPayment) throw new Error("Payment amount does not match selected consultation fee");
    await page.evaluate(() => document.querySelector("dialog[open]").close());
    // A listing is one consultation choice, even across different doctors.
    await page.goto(`http://127.0.0.1:${server.address().port}/doctor-listing.html`, { waitUntil: "networkidle2" });
    await page.waitForSelector('[data-listing-call="7"]');
    await page.click('[data-listing-call="7"][value="Audio"]');
    await page.click('[data-listing-call="8"][value="Video"]');
    const exclusiveChoice = await page.evaluate(() => {
      const checked=[...document.querySelectorAll('[data-listing-call]:checked')];
      const previous=document.querySelector('[data-listing-call="7"]').closest('.doctor-list-card').querySelector('[data-book-consultation]');
      const current=document.querySelector('[data-listing-call="8"]').closest('.doctor-list-card').querySelector('[data-book-consultation]');
      return checked.length===1 && checked[0].dataset.listingCall==='8' && checked[0].value==='Video' &&
        previous.disabled && previous.textContent==='Book consultation' && !current.disabled && current.textContent.endsWith(money(1200));
    });
    if(!exclusiveChoice) throw new Error('Selecting another doctor must clear the previous selection and CTA price');
    await page.click('[data-listing-call="7"][value="Video"]');
    const switchedBack=await page.evaluate(()=>{
      const selected=document.querySelectorAll('[data-listing-call]:checked');
      return selected.length===1 && selected[0].dataset.listingCall==='7' && document.querySelector('[data-listing-call="8"]').closest('.doctor-list-card').querySelector('[data-book-consultation]').disabled;
    });
    if(!switchedBack) throw new Error('Switching doctors back must remain exclusive');
    // Exercise every single-type provider without changing shared fixtures.
    const showSingleType = async (mode, unavailable = false) => {
      await page.goto(`http://127.0.0.1:${server.address().port}/doctor-listing.html`, { waitUntil: "networkidle2" });
      await page.waitForSelector('.doctor-list-card');
      await page.evaluate(({ mode, blocked }) => {
        doctors[0].modes = [mode];
        doctors[0].bookingDisabled = blocked;
        const query = document.getElementById('q');
        query.value = doctors[0].name;
        query.dispatchEvent(new Event('input', { bubbles: true }));
      }, { mode, blocked: unavailable });
    };
    for (const singleMode of ['Clinic', 'Online', 'Priority']) {
      await showSingleType(singleMode);
      const cardCorrect = await page.$eval('.doctor-list-card', card => {
        const d = doctors[0], variants = consultationPriceVariants(d);
        const rows = [...card.querySelectorAll('[data-consultation-price]')];
        return card.querySelector('.fee-label').textContent === 'Consultation fee' &&
          !card.querySelector('.consultation-price-note') && rows.length === variants.length &&
          rows.every((row,i) => row.querySelector('span').textContent === variants[i].label && row.querySelector('strong').textContent === money(variants[i].fee)) &&
          [...card.querySelectorAll('.doctor-actions button')].map(button => button.textContent).join('|') === 'View profile|Book consultation';
      });
      if (!cardCorrect) throw new Error(`Single-type card must show exact variant prices and two actions: ${singleMode}`);
      await page.click('.doctor-actions button.outline');
      await page.waitForFunction(() => location.pathname.endsWith('doctor-profile.html'));
      await showSingleType(singleMode);
      if (singleMode !== 'Clinic') {
        if (!await page.$eval('[data-book-consultation]', button=>button.disabled)) throw new Error('Choose audio or video before booking');
        for (const callType of ['Video','Audio']) {
          await page.click(`[data-listing-call][value="${callType}"]`);
          const selectionCorrect = await page.evaluate(() => {
            const d=doctors[0],selected=[...document.querySelectorAll('[data-listing-call]:checked')];
            return selected.length===1 && !document.querySelector('[data-book-consultation]').disabled &&
              document.querySelector('[data-book-consultation]').textContent.endsWith(money(consultationFee(d,d.modes[0],selected[0].value)));
          });
          if (!selectionCorrect) throw new Error('Listing selection or CTA amount is incorrect');
        }
      }
      await page.click('[data-book-consultation]');
      await page.waitForSelector('#bookingMode');
      await page.waitForFunction(mode => draft.mode === mode && (mode === 'Clinic' ? !draft.callType : draft.callType === 'Audio'), {}, singleMode);
      await page.waitForSelector('.demo-call-choice');
      if (singleMode !== 'Clinic') await page.waitForFunction(() => document.getElementById('summaryTotal').textContent === money(consultationFee(doctor(),draft.mode,'Audio')-(draft.discount||0)));
      await showSingleType(singleMode, true);
      if (!await page.$eval('[data-book-consultation]', button => button.disabled)) throw new Error(`Unavailable booking must be disabled: ${singleMode}`);
      await page.click('.doctor-actions button.outline');
      await page.waitForFunction(() => location.pathname.endsWith('doctor-profile.html'));
    }
    if (errors.length) throw new Error(errors.join("\n"));
    console.log(JSON.stringify({ width, doctorsChecked: providers.length, consultationAvailability: "profile and booking match for every doctor", priority: "independent of scheduled slots; unavailable guards respected", cards: "match doctor modes", tooltip: "passed", wording: "Standard", summary: "updates with consultation and call type", changeAppointment: "returns to doctor list" }));
    await page.close();
  }
} finally { await browser.close(); server.close(); }
