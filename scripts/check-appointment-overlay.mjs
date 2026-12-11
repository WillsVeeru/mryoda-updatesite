import puppeteer from "puppeteer-core";
const browser = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true });
try {
  const page = await browser.newPage();
  for (const width of [1440, 390]) {
    await page.setViewport({ width, height: 900 });
    await page.goto("http://127.0.0.1:3002/account/appointments/", { waitUntil: "networkidle2" });
    const frame = await page.waitForFrame(f => f.url().includes("my-appointments.html"));
    await frame.waitForFunction(() => typeof modal === "function");
    await frame.evaluate(() => modal("Priority consultation", "<p>Expect a call from the doctor within four hours.</p>"));
    await page.waitForFunction(() => document.querySelector("[data-care-modal-backdrop]")?.style.display === "block");
    await frame.waitForFunction(() => {
      const rect = document.querySelector("dialog[open]").getBoundingClientRect();
      return Math.abs(rect.left + rect.width / 2 + frameElement.getBoundingClientRect().left - parent.innerWidth / 2) < 2;
    });
    const covered = await page.evaluate(() => {
      const nav = document.querySelector(".acc-nav").getBoundingClientRect();
      const x = Math.max(1, nav.left + nav.width / 2), y = Math.min(innerHeight - 1, nav.top + 30);
      return document.elementFromPoint(x, y)?.hasAttribute("data-care-modal-backdrop");
    });
    if (!covered) throw new Error(`Sidebar not covered at ${width}`);
    await page.screenshot({ path: `${process.env.TEMP}/appointment-overlay-${width}.png` });
    await frame.click("dialog #close");
    await page.waitForFunction(() => document.querySelector("[data-care-modal-backdrop]")?.style.display === "none" && document.documentElement.style.overflow !== "hidden");
    console.log(`Appointments overlay and close passed at ${width}px`);
  }
} finally { await browser.close(); }
