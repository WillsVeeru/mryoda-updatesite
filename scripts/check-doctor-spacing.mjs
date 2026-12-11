import puppeteer from "puppeteer-core";
import os from "node:os";
import path from "node:path";
const base = process.argv[2] || "http://127.0.0.1:3000";
const browser = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true });
try {
  const page = await browser.newPage();
  for (const width of [1440, 390]) {
    await page.setViewport({ width, height: 900 });
    for (const file of ["find-doctors", "all-specialties", "doctor-listing", "doctor-profile", "appointment-booking", "patient-selection", "checkout-payment", "booking-confirmation"]) {
      await page.goto(`${base}/find-doctors/?step=${file}.html`, { waitUntil: "networkidle2" });
      const frame = await page.waitForFrame(f => f.url().includes(`/care-flows/${file}.html`));
      await frame.waitForFunction(() => document.querySelector("main")?.textContent.trim().length > 0);
      const outer = await page.evaluate(() => ({ header: document.querySelector("header").getBoundingClientRect().toJSON(), frameTop: document.querySelector("iframe").getBoundingClientRect().top, scrollY }));
      const inner = await frame.evaluate(() => {
        const first = document.querySelector("main > :first-child");
        const heading = document.querySelector("main h1, main h2");
        return { page: document.body.dataset.page, first: first?.className, firstTop: first?.getBoundingClientRect().top, paddingTop: first && getComputedStyle(first).paddingTop, headingTop: heading?.getBoundingClientRect().top };
      });
      if (Math.abs(outer.frameTop) > 2 || outer.scrollY > 2) throw new Error(`Extra host header space on ${file}`);
      if (file !== "find-doctors" && Math.abs(parseFloat(inner.paddingTop) - outer.header.height - 24) > 2) throw new Error(`Inconsistent content spacing on ${file}`);
      await page.evaluate(() => window.scrollTo({ top: 250, behavior: "instant" }));
      await frame.evaluate(() => modal("Position check", "<p>Popup centering check.</p>"));
      await frame.waitForSelector("dialog[open]");
      await frame.waitForFunction(() => {
        const dialog = document.querySelector("dialog[open]").getBoundingClientRect();
        const top = window.frameElement.getBoundingClientRect().top;
        const header = parent.document.querySelector("header").getBoundingClientRect().bottom;
        return Math.abs(dialog.y + dialog.height / 2 + top - (Math.max(0, header) + parent.innerHeight) / 2) < 3;
      }, { polling: 100, timeout: 10000 }).catch(async error => {
        console.log(await frame.evaluate(() => { const d=document.querySelector("dialog[open]"); const s=getComputedStyle(d); return { rect:d.getBoundingClientRect().toJSON(), css:{top:s.top,left:s.left,transform:s.transform,margin:s.margin,position:s.position}, visibleTop:getComputedStyle(document.documentElement).getPropertyValue("--site-visible-top"),visibleHeight:getComputedStyle(document.documentElement).getPropertyValue("--site-visible-height"),frameTop:frameElement.getBoundingClientRect().top,header:parent.document.querySelector("header").getBoundingClientRect().toJSON(),scroll:parent.scrollY }; }));
        await page.screenshot({path:path.join(os.tmpdir(), `doctor-popup-${width}.png`)});
        throw error;
      });
      const popup = await frame.evaluate(() => document.querySelector("dialog[open]").getBoundingClientRect().toJSON());
      const frameTop = await page.$eval("iframe", e => e.getBoundingClientRect().top);
      console.log(JSON.stringify({ width, file, outer, inner, popupCenter: popup.y + popup.height / 2 + frameTop }));
      if (file === "appointment-booking") await page.screenshot({ path: path.join(os.tmpdir(), `doctor-popup-${width}.png`) });
      await frame.evaluate(() => document.querySelector("dialog[open]").close());
      if (file === "appointment-booking") {
        await frame.evaluate(() => modal("Long popup", Array.from({ length: 30 }, () => "<p>Scrollable consultation information.</p>").join("")));
        await frame.waitForFunction(() => {
          const dialog = document.querySelector("dialog[open]");
          return dialog.scrollHeight > dialog.clientHeight && dialog.getBoundingClientRect().height <= parent.innerHeight - 100;
        }, { polling: 100 });
        await frame.evaluate(() => document.querySelector("dialog[open]").close());
      }
    }
  }
} finally { await browser.close(); }
