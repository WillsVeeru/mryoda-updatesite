import puppeteer from "puppeteer-core";

const baseUrl = process.argv[2] || "http://127.0.0.1:3000";

const browser = await puppeteer.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
});
try {
  const errors = [];
  for (const width of [1440, 390]) {
    const context = await browser.createBrowserContext();
    const page = await context.newPage();
    page.on("pageerror", error => errors.push(error.message));
    await page.setViewport({ width, height: 900 });
    for (const route of ["find-doctors", "epharmacy"]) {
      await page.goto(`${baseUrl}/${route}/`, { waitUntil: "networkidle2", timeout: 120000 });
      const element = await page.waitForSelector("iframe");
      const flow = await element.contentFrame();
      await flow.waitForSelector("main");
      const result = await flow.evaluate(() => ({
        title: document.title,
        content: document.querySelector("main").textContent.trim().length,
        chrome: [...document.querySelectorAll("body > header, body > footer")].filter(e => getComputedStyle(e).display !== "none").length,
        overflow: document.documentElement.scrollWidth > innerWidth,
        height: document.body.getBoundingClientRect().height,
      }));
      console.log(JSON.stringify({ width, route, ...result, errors }));
      if (result.overflow) console.log(await flow.evaluate(() => [...document.querySelectorAll("body *")].filter(e => e.getBoundingClientRect().right > innerWidth + 1 && getComputedStyle(e).visibility !== "hidden").slice(0, 12).map(e => ({tag: e.tagName, id: e.id, cls: e.className, width: e.getBoundingClientRect().width}))));
      if (!result.content || result.chrome || result.overflow) throw new Error("Flow layout check failed");
      if (route === "find-doctors") {
        await flow.goto(`${baseUrl}/care-flows/doctor-listing.html?specialty=General%20Physician&city=Hyderabad`, { waitUntil: "networkidle2" });
        await flow.waitForSelector(".doctor-actions");
        console.log(JSON.stringify({ width, listing: "loaded" }));
        if (width === 390) {
          await flow.click("#mobileFilters");
          await flow.waitForSelector(".filter-sheet-open");
          await flow.waitForFunction(() => {
            const panel = document.querySelector(".filter-sheet-open").getBoundingClientRect();
            const top = parseFloat(document.documentElement.style.getPropertyValue("--site-scroll-top")) || 0;
            const height = parseFloat(document.documentElement.style.getPropertyValue("--site-vh")) * 100;
            return Math.abs(panel.bottom - top - height) < 5;
          });
          await flow.click(".filter-sheet-close");
          await flow.waitForSelector(".filter-sheet-backdrop", { hidden: true });
        }
        await flow.click(".doctor-actions button:not(.outline)");
        await flow.waitForSelector("#bookingMode");
        console.log(JSON.stringify({ width, booking: "loaded" }));
      } else {
        await page.evaluate(() => window.scrollTo(0, 400));
        await flow.evaluate(() => document.querySelector(".med-card").click());
        await flow.waitForSelector(".med-drawer.open");
        await flow.waitForFunction(() => document.getElementById("medDrawer").getBoundingClientRect().right <= innerWidth + 1);
        await flow.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
        const drawerTop = await flow.$eval("#medDrawer", e => e.getBoundingClientRect().top);
        const frameTop = await element.evaluate(e => e.getBoundingClientRect().top);
        if (Math.abs(drawerTop + frameTop) > 5) throw new Error("Medicine drawer is outside the viewport");
        await flow.click(".med-drawer .btn-addcart");
        await flow.waitForFunction(() => document.getElementById("cartCountBadge").textContent.startsWith("1 item"));
        await flow.click(".med-drawer .drawer-back");
        console.log(JSON.stringify({ width, medicineDetails: "opened", cart: "added" }));
      }
    }
    await context.close();
  }
  if (errors.length) throw new Error(errors.join("\n"));
} finally {
  await browser.close();
}
